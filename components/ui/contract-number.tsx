/** Contract numbers always read left to right, also inside Arabic text. */
export const ContractNumber = ({ value }: { value: string }) => (
  <bdi dir="ltr" className="whitespace-nowrap">{value}</bdi>
);
