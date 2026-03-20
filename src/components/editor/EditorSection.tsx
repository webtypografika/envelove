"use client";

import dynamic from "next/dynamic";

const InvitationEditor = dynamic(
  () => import("./StampEditor").then((m) => ({ default: m.InvitationEditor })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-96 text-gray-400">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Φόρτωση editor...
        </div>
      </div>
    ),
  }
);

interface EditorSectionProps {
  productName: string;
  productId: string;
  unitPrice: number;
}

export function EditorSection({ productName, productId, unitPrice }: EditorSectionProps) {
  return <InvitationEditor productName={productName} productId={productId} unitPrice={unitPrice} />;
}
