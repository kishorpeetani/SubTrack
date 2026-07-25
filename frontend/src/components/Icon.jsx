import { icons } from "lucide-react";

const Icon = ({ name, ...props }) => {
  const LucideIcon = icons[name];
  if (!LucideIcon) return null;
  return <LucideIcon {...props} />;
};

export default Icon;
