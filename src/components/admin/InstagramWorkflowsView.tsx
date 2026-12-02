"use client";

import { useState } from "react";
import { InstagramWorkflowsPanel } from "@/components/admin/InstagramWorkflowsPanel";

export function InstagramWorkflowsView() {
  const [builderOpen, setBuilderOpen] = useState(false);

  return (
    <div className={builderOpen ? "" : "space-y-4"}>
      {!builderOpen ? (
        <div>
          <h2 className="text-xl font-bold text-zinc-900">گردش‌کار اینستاگرام</h2>
          <p className="mt-1 text-sm text-zinc-600">
            سازندهٔ کارت‌محور با کشیدن و رها کردن: شرط شروع → زنجیرهٔ اقدامات
            (کامنت، دایرکت، پست‌بک و پاسخ خودکار).
          </p>
        </div>
      ) : null}
      <InstagramWorkflowsPanel onBuilderOpenChange={setBuilderOpen} />
    </div>
  );
}