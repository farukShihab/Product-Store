import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => cleanup());

// next/image needs Next's config, so use a plain <img> in tests
vi.mock("next/image", () => ({
  default: ({ priority, fill, ...props }: any) => <img {...props} />,
}));