import { NativeModule, requireOptionalNativeModule } from 'expo';

export type ComposeFrame = {
  /** A PNG file (file://…). All frames are the same size, which becomes the video size. */
  uri: string;
  /** Seconds on screen. A single frame with 0 lasts as long as the audio after `audioStart`. */
  duration: number;
};

export type ComposeOptions = {
  frames: ComposeFrame[];
  /** The recitation (https://… or file://…, mp3 or m4a). Only the part needed is read. */
  audioUri: string;
  /** Where the ayah starts in the audio file, in seconds. The clip lasts as long as the frames. */
  audioStart: number;
  /** Name of the MP4 written to the app's cache folder, e.g. "scroll-ayah-94-5.mp4". */
  fileName: string;
};

declare class VideoComposerModule extends NativeModule<Record<string, never>> {
  /** Writes the MP4 and resolves with its file:// uri. */
  compose(options: ComposeOptions): Promise<string>;
}

/** Null in Expo Go, which doesn't include this module: video needs a development or store build. */
export default requireOptionalNativeModule<VideoComposerModule>('VideoComposer');
