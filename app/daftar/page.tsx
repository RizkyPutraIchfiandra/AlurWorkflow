import Account, { type AccountProps } from '../akun/form';
export const metadata = { title: 'Daftar akun · Alur' };
export default function Signup(props: AccountProps) {
  return <Account {...props} op="signup" />;
}
