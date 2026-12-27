package expo.modules.videocomposer

import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.transformer.Composition
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.EditedMediaItemSequence
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.File
import kotlin.math.max
import kotlin.math.roundToLong

class ComposeFrame : Record {
  @Field val uri: String = ""
  @Field val duration: Double = 0.0
}

class ComposeOptions : Record {
  @Field val frames: List<ComposeFrame> = emptyList()
  @Field val audioUri: String = ""
  @Field val audioStart: Double = 0.0
  @Field val fileName: String = "scroll-ayah.mp4"
}

/**
 * Builds the share video with Media3 Transformer: one image item per frame, held for its
 * duration, and the matching clip of the recitation as a second, audio-only sequence.
 */
class VideoComposerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VideoComposer")

    AsyncFunction("compose") { options: ComposeOptions, promise: Promise ->
      val context = appContext.reactContext
      if (context == null || options.frames.isEmpty()) {
        promise.reject("ERR_COMPOSE", "Nothing to compose", null)
        return@AsyncFunction
      }
      val output = File(context.cacheDir, File(options.fileName).name)
      output.delete()
      val startMs = (options.audioStart * 1000).roundToLong()

      val frameMs = if (options.frames.size == 1 && options.frames[0].duration <= 0) {
        // One still card: hold it for the whole recitation.
        val length = audioLengthMs(options.audioUri) - startMs
        if (length <= 0) {
          promise.reject("ERR_COMPOSE", "The recitation is empty", null)
          return@AsyncFunction
        }
        listOf(length)
      } else {
        options.frames.map { max(34L, (it.duration * 1000).roundToLong()) }
      }
      val images = options.frames.mapIndexed { i, frame ->
        EditedMediaItem.Builder(
          MediaItem.Builder()
            .setUri(frame.uri)
            .setMimeType(MimeTypes.IMAGE_PNG)
            .setImageDurationMs(frameMs[i])
            .build()
        ).setFrameRate(30).build()
      }
      val audio = EditedMediaItem.Builder(
        MediaItem.Builder()
          .setUri(options.audioUri)
          .setClippingConfiguration(
            MediaItem.ClippingConfiguration.Builder()
              .setStartPositionMs(startMs)
              .setEndPositionMs(startMs + frameMs.sum())
              .build()
          )
          .build()
      ).build()
      val composition = Composition.Builder(
        EditedMediaItemSequence.withVideoFrom(images),
        EditedMediaItemSequence.withAudioFrom(listOf(audio))
      ).build()

      // Transformer must be created and started on a thread with a Looper.
      Handler(Looper.getMainLooper()).post {
        Transformer.Builder(context)
          .setVideoMimeType(MimeTypes.VIDEO_H264)
          .setAudioMimeType(MimeTypes.AUDIO_AAC)
          .addListener(object : Transformer.Listener {
            override fun onCompleted(composition: Composition, exportResult: ExportResult) {
              promise.resolve(Uri.fromFile(output).toString())
            }

            override fun onError(composition: Composition, exportResult: ExportResult, exportException: ExportException) {
              promise.reject("ERR_COMPOSE", exportException.message ?: "Couldn't make the video", exportException)
            }
          })
          .build()
          .start(composition, output.absolutePath)
      }
    }
  }

  private fun audioLengthMs(uri: String): Long {
    val retriever = MediaMetadataRetriever()
    try {
      if (uri.startsWith("http")) retriever.setDataSource(uri, emptyMap()) else retriever.setDataSource(Uri.parse(uri).path)
      return retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L
    } finally {
      retriever.release()
    }
  }
}
