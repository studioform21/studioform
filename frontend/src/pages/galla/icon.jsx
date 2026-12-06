import React from "react";
import {
  Check,
  FileText,
  ReceiptText,
  ScanLine,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react";

const ICONS = {
  pos: ReceiptText,
  scan: ScanLine,
  customers: Users,
  wallet: Wallet,
  invoices: FileText,
  cart: ShoppingCart,
  check: Check,
};

export function Icon({ name, size = 20, ...props }) {
  const Component = ICONS[name];
  if (!Component) return null;
  return <Component size={size} aria-hidden="true" {...props} />;
}
