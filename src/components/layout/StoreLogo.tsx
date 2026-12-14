const sizes = {
  xs: 'text-[clamp(16px,4.6vw,21px)]',
  sm: 'text-[22px]',
  md: 'text-[30px]',
};

export function StoreLogo({ size = 'md' }: { size?: keyof typeof sizes }) {
  return (
    <span className={`store-name inline-block whitespace-nowrap leading-none ${sizes[size]}`}>
      V SOFTWARE
    </span>
  );
}
