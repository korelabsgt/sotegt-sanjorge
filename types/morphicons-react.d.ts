declare module "morphicons/react" {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

  export type MorphIconProps = SVGProps<SVGSVGElement> & {
    icon?: unknown;
    from?: unknown;
    to?: unknown;
    progress?: number;
    spring?: "smooth" | "snappy" | "bouncy" | Record<string, unknown>;
    size?: number | string;
    color?: string;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
    label?: string;
  };

  export const MorphIcon: ForwardRefExoticComponent<
    MorphIconProps & RefAttributes<unknown>
  >;
}
