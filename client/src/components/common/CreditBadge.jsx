import { Zap } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function CreditBadge({ className = "" }) {
  const { user } = useAuth();
  const credits = typeof user?.credits === "number" ? user.credits : 0;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-on-secondary text-xs font-medium tabular-nums ${className}`}
    >
      <Zap className="w-3.5 h-3.5 text-primary" />
      <span>{credits} credits</span>
    </span>
  );
}
