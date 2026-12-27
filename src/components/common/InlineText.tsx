import React from 'react';

interface InlineTextProps {
  text: string;
}

/**
 * Safely renders inline `code` pills (.rg-code) and **bold** spans without raw markdown markers.
 */
export const InlineText: React.FC<InlineTextProps> = ({ text }) => {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code key={idx} className="rg-code">
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={idx} className="font-bold text-[#212529] dark:text-white">
              <InlineText text={part.slice(2, -2)} />
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
