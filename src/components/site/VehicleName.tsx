import { Fragment } from "react";

/** Keeps hyphenated model names such as "V-Class" on one line. */
export default function VehicleName({ name }: { name: string }) {
  return name.split(" ").map((word, i) => (
    <Fragment key={i}>{i > 0 && " "}{/\w[-‑]\w/.test(word) ? <span className="whitespace-nowrap">{word}</span> : word}</Fragment>
  ));
}
