import Account, { type AccountProps } from '../akun/form';
export const metadata = { title: 'Atur kata sandi · Alur' };
export default function Update(props: AccountProps) {
  return <Account {...props} op="update" />;
}
