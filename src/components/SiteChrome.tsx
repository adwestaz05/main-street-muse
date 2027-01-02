import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { LogoLockup, LogoSeal } from './Logo';
import { EarnedTrustRow } from './EarnedTrust';
const NAVY='#1B2A4A', GOLD='#C9973F';
const links:[string,string][]=[['Map','/map'],['Towns','/#towns'],['Deals','/deals'],['Plan my day','/plan'],['Museville','/museville'],['For shops','/pricing'],['For chambers','/chambers'],['About','/about']];
// Carry the visitor's active town (saved by town/map pages) in town-scoped nav links.
function useSavedTown(){ const [t,setT]=useState(''); useEffect(()=>{ try{ setT(localStorage.getItem('msm-town')||''); }catch(e){} },[]); return t; }
function townHref(href:string,town:string){ return town && ['/map','/deals','/plan'].includes(href) ? `${href}/?town=${town}` : href; }
export function SiteHeader(){
  const [open,setOpen]=useState(false);
  const savedTown=useSavedTown();
  useEffect(()=>{
    if(!open) return;
    const onKey=(e:KeyboardEvent)=>{ if(e.key==='Escape') setOpen(false); };
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[open]);
  return <header className="site-header">
    <Link href="/" aria-label="Main and Muse home" style={{textDecoration:'none'}}><LogoLockup size={44} dark /></Link>
    <button type="button" className="site-menu-button" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="site-main-nav" onClick={()=>setOpen(v=>!v)}>
      <span aria-hidden="true" className="site-menu-icon"><span/><span/><span/></span>
    </button>
    <nav id="site-main-nav" aria-label="Main" className={`site-nav${open?' site-nav-open':''}`}>
      {links.map(([label,href])=><Link key={href} href={townHref(href,savedTown)} onClick={()=>setOpen(false)}>{label}</Link>)}
    </nav>
  </header>;
}
export function SiteFooter(){
  const router=useRouter();
  const savedTown=useSavedTown();
  // Trust row sits under the pricing CTA there — footer copy would duplicate it.
  const showTrust=router.pathname!=='/pricing';
  return <footer className="site-footer">
    <LogoSeal size={64} />
    <div style={{fontFamily:"Georgia,serif",fontSize:22,color:'white',marginTop:10}}>Main &amp; Muse</div>
    <p style={{maxWidth:560,margin:'8px auto',lineHeight:1.6}}>Hidden gems on main streets around the world.</p>
    {showTrust && <EarnedTrustRow dark />}
    <nav aria-label="Footer" className="site-footer-nav">
      {[...links,['List your business free',savedTown?`/add/?town=${savedTown}`:'/add/'],['Accessible hotels','/accessible-hotels/'],['Coupon guide','/coupon-guide/'],['Free listing guide','/free-listing-guide/'],['Contact','/contact'],['Privacy','/privacy'],['Terms','/terms']].map(([l,h])=><Link key={h+l} href={townHref(h,savedTown)}>{l}</Link>)}
      <a href="https://www.trustpilot.com/review/mainandmuse.com" target="_blank" rel="noopener noreferrer">Reviews on Trustpilot</a>
    </nav>
    <p style={{fontSize:13,margin:'10px 0 0'}}>© 2027 Main &amp; Muse · contact@mainandmuse.com</p>
  </footer>;
}
export function FormChrome({title,sub,children}:{title:string;sub?:string;children:React.ReactNode}){
  return <div className="form-shell">
    <div className="form-card">
      <div style={{display:'flex',justifyContent:'center',marginBottom:14}}><LogoLockup size={52}/></div>
      <h1 style={{fontFamily:"Georgia,serif",color:NAVY,fontSize:30,textAlign:'center',margin:'0 0 8px',textWrap:'balance'} as React.CSSProperties}>{title}</h1>
      {sub && <p style={{color:'#4A5568',lineHeight:1.6,textAlign:'center',margin:'0 0 20px'}}>{sub}</p>}
      {children}
      <p style={{fontSize:13,color:'#5B6B7F',textAlign:'center',marginTop:18,lineHeight:1.5}}>Secure form on mainandmuse.com · Questions? contact@mainandmuse.com</p>
    </div>
  </div>;
}
export const formInput:React.CSSProperties={width:'100%',padding:'14px 16px',minHeight:52,borderRadius:8,border:'1.5px solid #B9C7D8',marginTop:6,boxSizing:'border-box',fontSize:16,background:'white',color:'#2E3440'};
export const formLabel:React.CSSProperties={display:'block',marginBottom:16,fontSize:15,fontWeight:700,color:NAVY};
