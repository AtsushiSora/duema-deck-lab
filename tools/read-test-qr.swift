// Decode a local test screenshot independently of the app's encoder.
import Foundation
import Vision
let image = URL(fileURLWithPath: CommandLine.arguments[1])
let request = VNDetectBarcodesRequest()
request.symbologies = [.qr]
do {
    try VNImageRequestHandler(url: image).perform([request])
    guard let value = request.results?.first?.payloadStringValue else { exit(1) }
    print(value)
} catch {
    FileHandle.standardError.write(Data(String(describing: error).utf8))
    exit(2)
}
