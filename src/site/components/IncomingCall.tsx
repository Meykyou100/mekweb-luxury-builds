import { Mic, Phone, PhoneOff, Video } from "lucide-react";
import { dayLabel, fromIso, moments, type Booking } from "@site/integrations/booking";
import { WhatsApp } from "./Icons";
import { MarkSvg } from "./MarkSvg";

const CALL = { telephone: "Appel entrant", whatsapp: "Appel WhatsApp", visio: "Appel vidéo" };

/** What the visitor's phone will show: follows the chosen means, day and moment. Decorative (the form says the same in words). */
export function IncomingCall({ type, date, moment }: Pick<Booking, "type" | "date" | "moment">) {
  const when = [date && dayLabel(fromIso(date)), moments.find((m) => m.id === moment)?.text].filter(Boolean).join(", ");
  return (
    <div className={`call call--${type}`} aria-hidden="true">
      <div className="call__screen">
        <span className="call__avatar">
          <i />
          <i />
          <span>
            <MarkSvg />
          </span>
        </span>
        <p className="call__who">
          <small key={type}>{CALL[type]}</small>
          <strong>MekWeb Agency</strong>
          <span>{when || "Le jour que vous choisissez"}</span>
        </p>
        <span className="call__self" />
        <div className="call__keys">
          <span className="call__key call__key--no">
            <PhoneOff size={24} strokeWidth={1.8} />
          </span>
          <span className="call__key call__key--mic">
            <Mic size={22} strokeWidth={1.8} />
          </span>
          <span className="call__key call__key--yes" key={type}>
            {type === "whatsapp" ? <WhatsApp size={28} /> : type === "visio" ? <Video size={26} strokeWidth={1.8} /> : <Phone size={24} strokeWidth={1.8} />}
          </span>
        </div>
      </div>
    </div>
  );
}
