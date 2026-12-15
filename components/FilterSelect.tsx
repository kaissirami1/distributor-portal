"use client";

import type { SelectHTMLAttributes } from "react";

// A dropdown that applies itself as soon as something is picked (no need to press Search)
export function FilterSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
    return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
