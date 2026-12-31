import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Welcome from './welcome';
export default function Home(){
  const r=useRouter();
  useEffect(()=>{ if(r.isReady && r.query.town){ r.replace('/map?town='+encodeURIComponent(String(r.query.town))); } },[r.isReady]);
  return <Welcome/>;
}
