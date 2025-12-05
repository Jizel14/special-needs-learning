'use client';

import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}

export function FormField({ label, error, children, required }: FormFieldProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
    >
      <Label className="text-base font-semibold">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {children}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-500"
        >
          {error}
        </motion.p>
      )}
    </motion.div>
  );
}

interface EnhancedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export function EnhancedInput({ label, error, icon, className, ...props }: EnhancedInputProps) {
  return (
    <FormField label={label} error={error} required={props.required}>
      <motion.div
        whileFocus={{ scale: 1.02 }}
        className="relative"
      >
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <Input
          className={`text-base h-12 px-4 ${icon ? 'pl-10' : ''} ${className || ''}`}
          {...props}
        />
      </motion.div>
    </FormField>
  );
}

interface EnhancedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function EnhancedTextarea({ label, error, className, ...props }: EnhancedTextareaProps) {
  return (
    <FormField label={label} error={error} required={props.required}>
      <motion.div whileFocus={{ scale: 1.01 }}>
        <Textarea
          className={`text-base min-h-[120px] ${className || ''}`}
          {...props}
        />
      </motion.div>
    </FormField>
  );
}

interface EnhancedSelectProps {
  label: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
  value?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
}

export function EnhancedSelect({ label, error, options, value, onValueChange, required }: EnhancedSelectProps) {
  return (
    <FormField label={label} error={error} required={required}>
      <motion.div whileFocus={{ scale: 1.02 }}>
        <Select value={value} onValueChange={onValueChange}>
          <SelectTrigger className="text-base h-12">
            <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-base">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>
    </FormField>
  );
}

