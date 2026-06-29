import { BrowserMultiFormatReader } from "@zxing/browser";
import { Camera, Keyboard, ScanLine, StopCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { extractItemCode } from "../lib/format.js";

export default function Scanner({ onScan, disabled }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const cooldownRef = useRef(false);
  const [manualCode, setManualCode] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [scannerError, setScannerError] = useState("");

  const stopCamera = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setCameraActive(false);
  };

  const startCamera = async () => {
    setScannerError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setScannerError("Camera scanning needs browser camera access.");
      return;
    }

    try {
      const reader = new BrowserMultiFormatReader();
      controlsRef.current = await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result) => {
          if (!result || cooldownRef.current) return;
          cooldownRef.current = true;
          const itemCode = extractItemCode(result.getText());
          onScan(itemCode);

          window.setTimeout(() => {
            cooldownRef.current = false;
          }, 1200);
        }
      );
      setCameraActive(true);
    } catch (error) {
      setScannerError(error.message || "Unable to start camera.");
      stopCamera();
    }
  };

  useEffect(() => () => stopCamera(), []);

  const submitManual = (event) => {
    event.preventDefault();
    const itemCode = extractItemCode(manualCode);
    if (!itemCode) return;
    onScan(itemCode);
    setManualCode("");
  };

  return (
    <section className="tool-panel scanner-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Scan & Fetch</p>
          <h2>Item lookup</h2>
        </div>
        <button
          className={`icon-button ${cameraActive ? "danger" : ""}`}
          type="button"
          onClick={cameraActive ? stopCamera : startCamera}
          disabled={disabled}
          title={cameraActive ? "Stop camera" : "Start camera"}
        >
          {cameraActive ? <StopCircle size={20} /> : <Camera size={20} />}
        </button>
      </div>

      <div className="scanner-frame">
        <video ref={videoRef} muted playsInline />
        {!cameraActive && (
          <div className="scanner-placeholder">
            <ScanLine size={42} />
            <span>Camera standby</span>
          </div>
        )}
      </div>

      {scannerError && <p className="inline-error">{scannerError}</p>}

      <form className="manual-code" onSubmit={submitManual}>
        <Keyboard size={18} />
        <input
          value={manualCode}
          onChange={(event) => setManualCode(event.target.value)}
          placeholder="Item Code"
          disabled={disabled}
        />
        <button type="submit" disabled={disabled || !manualCode.trim()}>
          Fetch
        </button>
      </form>
    </section>
  );
}
