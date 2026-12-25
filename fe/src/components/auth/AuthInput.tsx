import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  rightLabel?: ReactNode;
  icon?: ReactNode;
  error?: string;
}

const AuthInput = ({
  label,
  rightLabel,
  icon,
  error,
  type = 'text',
  className = '',
  ...rest
}: AuthInputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[12.5px] font-semibold text-slate-700">{label}</label>
        {rightLabel}
      </div>

      <div
        className={`h-[46px] rounded-xl bg-[#FFF9F6] border-[1.5px] px-3.5 flex items-center gap-2.5 transition focus-within:bg-white focus-within:ring-4 ${
          error
            ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/10'
            : 'border-orange-200/80 focus-within:border-[#EE4D2D] focus-within:ring-[#EE4D2D]/12'
        }`}
      >
        {icon && <span className="text-orange-400 shrink-0">{icon}</span>}
        <input
          type={inputType}
          className={`w-full bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400 ${className}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            className="text-orange-400 hover:text-[#EE4D2D] transition shrink-0 cursor-pointer"
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {error && <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
};

export default AuthInput;
