// 사진에서 차만 오려 투명 PNG로 저장한다
import Vision
import CoreImage
import AppKit
let out = CommandLine.arguments[1]
let ctx = CIContext()
for p in CommandLine.arguments.dropFirst(2) {
  let u = URL(fileURLWithPath: p)
  let h = VNImageRequestHandler(url: u)
  let r = VNGenerateForegroundInstanceMaskRequest()
  do {
    try h.perform([r])
    guard let o = r.results?.first else { print("none", p); continue }
    // 가장 넓은 피사체 하나만 고른다
    var best = 0, area = 0
    for i in o.allInstances {
      let m = try o.generateMask(forInstances: [i])
      CVPixelBufferLockBaseAddress(m, .readOnly)
      let w = CVPixelBufferGetWidth(m), ht = CVPixelBufferGetHeight(m), b = CVPixelBufferGetBytesPerRow(m)
      let d = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to: Float32.self)
      var a = 0
      for y in stride(from: 0, to: ht, by: 4) { for x in stride(from: 0, to: w, by: 4) where d[y * b / 4 + x] > 0.5 { a += 1 } }
      CVPixelBufferUnlockBaseAddress(m, .readOnly)
      if a > area { area = a; best = i }
    }
    let px = try o.generateMaskedImage(ofInstances: [best], from: h, croppedToInstancesExtent: true)
    let ci = CIImage(cvPixelBuffer: px)
    let dst = URL(fileURLWithPath: out).appendingPathComponent(u.deletingPathExtension().lastPathComponent + ".png")
    try ctx.writePNGRepresentation(of: ci, to: dst, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
    print("ok", dst.lastPathComponent, ci.extent.size, "instances", o.allInstances.count)
  } catch { print("error", p, error) }
}
