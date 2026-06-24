"use client";

import { useEffect, useState } from "react";
import QR from "qrcode";

export function QRCode({ value, size = 120 }: { value: string | null; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl("");
      return;
    }
    QR.toDataURL(value, { margin: 1, width: size * 2, errorCorrectionLevel: "M" })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!value || !dataUrl) {
    return (
      <div
        className="flex items-center justify-center border border-dashed border-slate-400 text-center text-[8px] leading-tight text-slate-400"
        style={{ width: size, height: size }}
      >
        Set UPI ID
        <br />
        in Settings
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUrl} alt="UPI QR code" width={size} height={size} />;
}
