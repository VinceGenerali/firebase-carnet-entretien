'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface InputMaskProps extends React.InputHTMLAttributes<HTMLInputElement> {
  mask: string;
}

const InputMask = React.forwardRef<HTMLInputElement, InputMaskProps>(
  ({ mask, onChange, ...props }, ref) => {
    
    const format = (value: string) => {
      let formattedValue = '';
      let valueIndex = 0;
      for (let i = 0; i < mask.length && valueIndex < value.length; i++) {
        const maskChar = mask[i];
        const valueChar = value[valueIndex];

        if (maskChar === 'X') { // Letter
          if (/[a-zA-Z]/.test(valueChar)) {
            formattedValue += valueChar.toUpperCase();
            valueIndex++;
          } else {
             break; 
          }
        } else if (maskChar === 'N') { // Number
          if (/[0-9]/.test(valueChar)) {
            formattedValue += valueChar;
            valueIndex++;
          } else {
            break;
          }
        } else { // Separator
          formattedValue += maskChar;
          if (maskChar === valueChar) {
             valueIndex++;
          }
        }
      }
      return formattedValue;
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
      const formatted = format(rawValue);
      e.target.value = formatted;
      if (onChange) {
        onChange(e);
      }
    };

    return <Input ref={ref} onChange={handleChange} {...props} />;
  }
);
InputMask.displayName = 'InputMask';

export { InputMask };
