// The Avystrix logo. The files in public/img are generated from the brand artwork:
// run `python3 brand/source/web.py` after changing anything in brand/.

type Props = {
  /** "header": owl + Avystrix. "footer": owl + Avystrix + tagline. */
  variant?: "header" | "footer";
  className?: string;
};

export default function Logo({ variant = "header", className }: Props) {
  if (variant === "footer") {
    return (
      <img
        className={className}
        src="/img/logo-full.svg"
        alt="Avystrix: Innovate. Transform. Accelerate."
        width={240}
        height={196}
      />
    );
  }
  return <img className={className} src="/img/logo-horizontal.svg" alt="Avystrix" width={191} height={34} />;
}
