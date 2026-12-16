import Account, { type AccountProps } from '../akun/form';
export const metadata = { title: 'Lupa kata sandi · Alur' };
export default function Forgot(props: AccountProps) {
  return <Account {...props} op="forgot" />;
}
