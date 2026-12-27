import AVFoundation
import ExpoModulesCore
import UIKit

struct ComposeFrame: Record {
  @Field var uri: String = ""
  @Field var duration: Double = 0
}

struct ComposeOptions: Record {
  @Field var frames: [ComposeFrame] = []
  @Field var audioUri: String = ""
  @Field var audioStart: Double = 0
  @Field var fileName: String = "scroll-ayah.mp4"
}

final class ComposeException: GenericException<String> {
  override var reason: String { param }
}

/// Builds the share video: still frames held for their durations, then the matching clip of the
/// recitation laid under them. Everything happens on the phone.
public class VideoComposerModule: Module {
  public func definition() -> ModuleDefinition {
    Name("VideoComposer")

    AsyncFunction("compose") { (options: ComposeOptions) async throws -> String in
      guard !options.frames.isEmpty else { throw ComposeException("No frames") }
      guard let audio = URL(string: options.audioUri) else { throw ComposeException("Bad audio uri") }
      let caches = try FileManager.default.url(for: .cachesDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
      let output = caches.appendingPathComponent((options.fileName as NSString).lastPathComponent)

      var frames = options.frames
      if frames.count == 1 && frames[0].duration <= 0 {
        // One still card: hold it for the whole recitation.
        let length = try await AVURLAsset(url: audio).load(.duration).seconds - options.audioStart
        guard length > 0 else { throw ComposeException("The recitation is empty") }
        frames[0].duration = length
      }

      let silent = FileManager.default.temporaryDirectory.appendingPathComponent("compose-\(UUID().uuidString).mp4")
      defer { try? FileManager.default.removeItem(at: silent) }
      let length = try await Self.writeFrames(frames, to: silent)
      try await Self.addAudio(video: silent, audio: audio, audioStart: options.audioStart, length: length, to: output)
      return output.absoluteString
    }
  }

  private static func image(_ uri: String) throws -> CGImage {
    guard let url = URL(string: uri), let image = UIImage(contentsOfFile: url.path)?.cgImage else {
      throw ComposeException("Couldn't read frame \(uri)")
    }
    return image
  }

  /// H.264 video with one sample per frame, each shown until the next one starts.
  private static func writeFrames(_ frames: [ComposeFrame], to url: URL) async throws -> CMTime {
    let first = try image(frames[0].uri)
    // H.264 wants even dimensions.
    let width = first.width & ~1
    let height = first.height & ~1

    let writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
    let input = AVAssetWriterInput(
      mediaType: .video,
      outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height]
    )
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(
      assetWriterInput: input,
      sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
        kCVPixelBufferWidthKey as String: width,
        kCVPixelBufferHeightKey as String: height,
      ]
    )
    writer.add(input)
    guard writer.startWriting() else { throw writer.error ?? ComposeException("Couldn't start the video") }
    writer.startSession(atSourceTime: .zero)

    var time = CMTime.zero
    for (index, frame) in frames.enumerated() {
      let buffer = try pixelBuffer(index == 0 ? first : image(frame.uri), pool: adaptor.pixelBufferPool, width: width, height: height)
      while !input.isReadyForMoreMediaData {
        try await Task.sleep(nanoseconds: 5_000_000)
      }
      guard adaptor.append(buffer, withPresentationTime: time) else {
        throw writer.error ?? ComposeException("Couldn't write frame \(index)")
      }
      time = CMTimeAdd(time, CMTime(seconds: max(frame.duration, 1.0 / 30), preferredTimescale: 600))
    }
    input.markAsFinished()
    writer.endSession(atSourceTime: time)
    await writer.finishWriting()
    guard writer.status == .completed else { throw writer.error ?? ComposeException("Couldn't finish the video") }
    return time
  }

  private static func pixelBuffer(_ image: CGImage, pool: CVPixelBufferPool?, width: Int, height: Int) throws -> CVPixelBuffer {
    var made: CVPixelBuffer?
    if let pool {
      CVPixelBufferPoolCreatePixelBuffer(nil, pool, &made)
    } else {
      CVPixelBufferCreate(nil, width, height, kCVPixelFormatType_32ARGB, nil, &made)
    }
    guard let buffer = made else { throw ComposeException("Out of memory for a frame") }
    CVPixelBufferLockBaseAddress(buffer, [])
    defer { CVPixelBufferUnlockBaseAddress(buffer, []) }
    guard
      let context = CGContext(
        data: CVPixelBufferGetBaseAddress(buffer),
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(buffer),
        space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue
      )
    else { throw ComposeException("Couldn't draw a frame") }
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
    return buffer
  }

  /// Lays the recitation from `audioStart` under the video and writes an MP4 with AAC audio.
  /// The audio may be a remote file: only the needed part is read.
  private static func addAudio(video: URL, audio: URL, audioStart: Double, length: CMTime, to output: URL) async throws {
    let composition = AVMutableComposition()
    let videoAsset = AVURLAsset(url: video)
    let audioAsset = AVURLAsset(url: audio)
    guard let videoTrack = try await videoAsset.loadTracks(withMediaType: .video).first else {
      throw ComposeException("The frames made no video")
    }
    guard let audioTrack = try await audioAsset.loadTracks(withMediaType: .audio).first else {
      throw ComposeException("The recitation has no audio")
    }
    try composition
      .addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)?
      .insertTimeRange(CMTimeRange(start: .zero, duration: length), of: videoTrack, at: .zero)

    let start = CMTime(seconds: audioStart, preferredTimescale: 600)
    let available = CMTimeSubtract(try await audioAsset.load(.duration), start)
    try composition
      .addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)?
      .insertTimeRange(CMTimeRange(start: start, duration: CMTimeMinimum(length, available)), of: audioTrack, at: .zero)

    try? FileManager.default.removeItem(at: output)
    guard let export = AVAssetExportSession(asset: composition, presetName: AVAssetExportPresetHighestQuality) else {
      throw ComposeException("Couldn't export the video")
    }
    export.outputURL = output
    export.outputFileType = .mp4
    export.shouldOptimizeForNetworkUse = true
    await export.export()
    guard export.status == .completed else { throw export.error ?? ComposeException("Couldn't export the video") }
  }
}
