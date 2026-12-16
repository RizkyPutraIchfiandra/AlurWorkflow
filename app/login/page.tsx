import Account, { type AccountProps } from '../akun/form';
export const metadata = { title: 'Login · Alur' };
export default function Login(props: AccountProps) {
  return <Account {...props} op="login" />;
}
