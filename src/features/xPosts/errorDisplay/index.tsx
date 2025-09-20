import { Button } from "antd";

interface ErrorDisplayProps {
  errors: string[];
  onClear: () => void;
}

export const ErrorDisplay = ({ errors, onClear }: ErrorDisplayProps) => {
  if (errors.length === 0) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
      <div className="flex justify-between items-start">
        <div className="text-red-800 text-sm">
          {errors.map((error, index) => (
            <div key={index} className="mb-1">
              • {error}
            </div>
          ))}
        </div>
        <Button
          type="text"
          size="small"
          onClick={onClear}
          className="text-red-600 hover:text-red-800"
        >
          ✕
        </Button>
      </div>
    </div>
  );
};
