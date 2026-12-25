import { Mail, Smartphone } from 'lucide-react';

export type AuthMethod = 'email' | 'phone';

interface AuthMethodTabsProps {
  value: AuthMethod;
  onChange: (method: AuthMethod) => void;
}

const AuthMethodTabs = ({ value, onChange }: AuthMethodTabsProps) => {
  return (
    <div className="grid grid-cols-2 bg-orange-50/80 border border-orange-100 p-1 rounded-[13px] mb-5">
      <button
        type="button"
        onClick={() => onChange('email')}
        className={`py-2.5 px-3 rounded-[10px] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
          value === 'email'
            ? 'bg-white text-[#EE4D2D] shadow-xs'
            : 'text-slate-600 hover:text-[#EE4D2D]'
        }`}
      >
        <Mail className="w-4 h-4" />
        Dùng Email
      </button>

      <button
        type="button"
        onClick={() => onChange('phone')}
        className={`py-2.5 px-3 rounded-[10px] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
          value === 'phone'
            ? 'bg-white text-[#EE4D2D] shadow-xs'
            : 'text-slate-600 hover:text-[#EE4D2D]'
        }`}
      >
        <Smartphone className="w-4 h-4" />
        Dùng Số điện thoại
      </button>
    </div>
  );
};

export default AuthMethodTabs;
