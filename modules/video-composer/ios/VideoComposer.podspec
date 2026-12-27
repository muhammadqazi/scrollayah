Pod::Spec.new do |s|
  s.name           = 'VideoComposer'
  s.version        = '0.1.0'
  s.summary        = 'Builds an MP4 from still frames and an audio clip'
  s.description    = 'Scroll Ayah share video: still frames with durations plus a clip of the recitation, written with AVFoundation.'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
