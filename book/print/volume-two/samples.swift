// Optional macOS visual cross-check, independent of the text extractor.
import Foundation
import AppKit
import PDFKit

guard CommandLine.arguments.count == 2 else { fatalError("Supply the proof name") }
let proof = CommandLine.arguments[1]
guard proof.range(of: #"^[a-z0-9][a-z0-9-]*$"#, options: .regularExpression) != nil else {
    fatalError("Invalid proof name")
}
let root = URL(fileURLWithPath: ".artifacts/print/volume-two/\(proof)/final")
let output = root.appendingPathComponent("samples")
try FileManager.default.createDirectory(at: output, withIntermediateDirectories: false)

func save(_ image: NSImage, _ name: String) throws {
    guard let tiff = image.tiffRepresentation,
          let png = NSBitmapImageRep(data: tiff)?.representation(using: .png, properties: [:])
    else { fatalError("Cannot render \(name)") }
    try png.write(to: output.appendingPathComponent(name + ".png"), options: .withoutOverwriting)
}

for lang in ["zh", "en"] {
    guard let doc = PDFDocument(url: root.appendingPathComponent("volume-two-\(lang)-A5-R3.pdf"))
    else { fatalError("Missing \(lang) proof") }
    let selection = lang == "zh" ? [1,2,5,6,7,9,71,130,181,191,242,doc.pageCount]
                                : [1,2,5,6,7,9,91,172,180,200,314,doc.pageCount]
    let sheet = NSImage(size: NSSize(width: 1120, height: 1230))
    sheet.lockFocus()
    NSColor(white: 0.91, alpha: 1).setFill()
    NSRect(origin: .zero, size: sheet.size).fill()
    for (i, n) in selection.enumerated() {
        guard let page = doc.page(at: n - 1) else { fatalError("Missing page \(n)") }
        let image = page.thumbnail(of: NSSize(width: 800, height: 1134), for: .mediaBox)
        try save(image, "\(lang)-\(n)")
        let x = CGFloat(i % 4 * 280 + 8)
        let y = CGFloat((2 - i / 4) * 410 + 28)
        image.draw(in: NSRect(x: x, y: y, width: 264, height: 374))
        ("\(lang.uppercased())   \(n)" as NSString).draw(at: NSPoint(x: x, y: y - 20),
            withAttributes: [.font: NSFont.systemFont(ofSize: 13), .foregroundColor: NSColor.black])
    }
    sheet.unlockFocus()
    try save(sheet, "\(lang)-sheet")
    print(lang, doc.pageCount, selection)
}
