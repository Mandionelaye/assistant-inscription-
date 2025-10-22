import { Button } from "@radix-ui/themes";

const OptionButton = ({ text, onSelect }) => {
  return (
    <Button
      onClick={onSelect}
      className="p-3 bg-yellow-500 capitalize hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {text}
    </Button>
  );
};

export default OptionButton;