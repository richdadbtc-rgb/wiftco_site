import Container from '@/components/Container';
import { IcoBolt, IcoShield, IcoChat, IcoGlobe } from '@/components/icons';
interface PageHeaderProps { eyebrow:string; title:string; subtitle?:string; dark?:boolean; }
export default function PageHeader({eyebrow,title,subtitle,dark=false}:PageHeaderProps){
 const Icon=/legal|privacy|cookie|account/i.test(eyebrow)?IcoShield:/help|contact/i.test(eyebrow)?IcoChat:/blog/i.test(eyebrow)?IcoGlobe:IcoBolt;
 return <section className={`wf-page-header${dark?' wf-page-header-deep':''}`}><Container><span className="wf-header-icon" aria-hidden="true"><Icon size={34}/></span><span className="wf-kicker">{eyebrow}</span><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</Container></section>;
}
