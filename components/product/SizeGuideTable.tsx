import { sizeGuide, formMeasurements } from "@/data/products";

export function SizeGuideTable() {
  return (
    <div className="space-y-10">
      <div className="overflow-x-auto">
        <table className="tnum w-full min-w-[420px] border-collapse text-left text-small">
          <caption className="caps mb-4 text-left text-mute">Body measurements, cm</caption>
          <thead>
            <tr className="border-b border-ink">
              {sizeGuide.columns.map((c) => (
                <th key={c} scope="col" className="caps py-3 pr-4 font-normal">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizeGuide.rows.map((r) => (
              <tr key={r[0]} className="border-b border-line">
                {r.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="py-3 pr-4 font-normal">{cell}</th>
                  ) : (
                    <td key={i} className="py-3 pr-4 text-mute">{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[260px] border-collapse text-left text-small">
          <caption className="caps mb-4 text-left text-mute">Steel-ball belt, waist cm</caption>
          <tbody>
            {sizeGuide.belt.map((r) => (
              <tr key={r[0]} className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-normal">{r[0]}</th>
                <td className="py-3 text-mute">{r[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="max-w-[62ch] text-small">
        <h3 className="caps mb-3">How to measure</h3>
        <p><strong className="font-normal">Bust:</strong> around the fullest part, tape level. <strong className="font-normal">Waist:</strong> around the narrowest part. <strong className="font-normal">Hip:</strong> around the fullest part, about 20cm below the waist.</p>
        <p className="mt-3 text-mute">Pieces are photographed on a studio form measuring bust {formMeasurements.bust}, waist {formMeasurements.waist}, hip {formMeasurements.hip} {formMeasurements.unit} ({formMeasurements.note}). Sizes and measurements are to be confirmed by the designer.</p>
      </div>
    </div>
  );
}
