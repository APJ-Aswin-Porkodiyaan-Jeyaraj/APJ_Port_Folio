/* Render editable content before the navigation code runs. Static HTML is a fallback. */
(() => {
  const c=window.PORTFOLIO_CONTENT;if(!c)return;
  const q=(sel,root=document)=>root.querySelector(sel);
  const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
  const chips=items=>{const x=el('div','chips');items.forEach(t=>x.append(el('span','',t)));return x;};
  for(const section of document.querySelectorAll('main section')){
    const d=c[section.id];if(!d)continue;
    for(const x of section.querySelectorAll('[data-content]')){
      const value=d[x.dataset.content];if(typeof value!=='string')continue;
      if(x.matches('.eyebrow,.portrait-frame figcaption')){const dot=x.querySelector('span');x.replaceChildren(...(dot?[dot]:[]),document.createTextNode(value));}else x.textContent=value;
    }
    const h=q('[data-heading]',section);if(h){h.replaceChildren(document.createTextNode(d.heading+' '));if(section.id==='home'||section.id==='about'||section.id==='contact')h.append(el('br'));if(d.headingAccent)h.append(el(section.id==='home'?'span':'em','',d.headingAccent));}
  }
  if(c.fullName)document.querySelectorAll(".name-watermark").forEach(x=>x.textContent=c.fullName);
  const about=c.about;
  if(about){q('.body-copy').replaceChildren(...about.paragraphs.map(t=>el('p','',t)));q('.metrics').replaceChildren(...about.metrics.map(m=>{const x=el('div');x.append(el('strong','',m.value),el('small','',m.label));return x;}));}
  const exp=c.experience;
  if(exp){q('.timeline').replaceChildren(...exp.roles.map(r=>{const x=el('div');x.append(el('span','timeline-dot'),el('h4','',r.title),el('p','',r.dates));return x;}));q('.contributions ul').replaceChildren(...exp.contributions.map(t=>el('li','',t)));}
  if(c.projects){q('.projects-grid').replaceChildren(...c.projects.items.map((p,i)=>{
    const a=el('article','project reveal'+(p.featured?' featured':''));a.id=`project-${i+1}`;a.dataset.category=p.category;a.dataset.shortTitle=p.shortTitle||p.title;
    const media=el('div','project-media'), scale=el('div','scroll-scale'), img=el('img');img.src=p.image||'assets/data.svg';img.alt='';img.loading='lazy';img.width=560;img.height=380;scale.append(img);media.append(scale,el('span','media-index',String(i+1).padStart(2,'0')),el('span','media-note','AI concept art'));
    const body=el('div','project-body'),meta=el('div','project-meta');meta.append(el('span','tag',p.tag));if(p.status)meta.append(el('span','project-status'+(/progress/i.test(p.status)?' wip':''),p.status));body.append(meta,el('h3','',p.title),el('p','',p.description),chips(p.tools||[]));
    if(p.pipeline?.length){const line=el('div','pipeline');p.pipeline.forEach((t,j)=>{if(j)line.append(el('b','','→'));line.append(el('span','',t));});body.append(line);}
    const detail=el('details'),sum=el('summary','','Explore case study '),plus=el('span','','+');plus.setAttribute('aria-hidden','true');sum.append(plus);const dl=el('dl');(p.caseStudy||[]).forEach(x=>dl.append(el('dt','',x.label),el('dd','',x.text)));detail.append(sum,dl);body.append(detail);a.append(media,body);return a;
  }));}
  if(c.skills)q('.skill-grid').replaceChildren(...c.skills.groups.map(g=>{const a=el('article','skill-card'+(g.training?' training':''));const icon=el('span','skill-icon',g.icon);icon.setAttribute('aria-hidden','true');a.append(icon);if(g.training)a.append(el('span','tag','TRAINING'));a.append(el('h3','',g.title),chips([...g.items,...(g.trainingItems||[]).map(t=>t+' · Training')]));if(g.note)a.append(el('p','',g.note));return a;}));
  if(c.education)q('.education-grid').replaceChildren(...c.education.qualifications.map((g,i)=>{const a=el('article','education-card'),art=el('div','education-image'+(i%2?' fire':''));art.style.setProperty('--edu-art',`url('assets/${i%2?'orbit':'signal'}.webp')`);art.setAttribute('aria-hidden','true');const body=el('div');body.append(el('span','date',g.dates),el('h3','',g.title),el('p','',g.institution));a.append(art,body);return a;}));
  if(c.links?.enquiryEmail){const a=q('.email-button');if(a){a.href='mailto:'+c.links.enquiryEmail;a.textContent=c.links.enquiryEmail;}}
  if(c.links?.linkedin){for(const a of document.querySelectorAll('a[href*="linkedin.com"]'))a.href=c.links.linkedin;}
})();
