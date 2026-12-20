/* Render editable people and publication records. No external JS dependencies. */
(() => {
  'use strict';
  const content = window.SITE_CONTENT || {};
  const escapeHTML = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const peopleEl = document.getElementById('people-groups');
  if (peopleEl) {
    peopleEl.replaceChildren();
    const labels = [
      ['leader', ''], ['phd','PhD students'], ['postdoc','Postdoctoral researchers'], ['projects','Undergraduate and project students']
    ];
    const people = content.people || [];
    const students = (content.projectStudents || []).map(p => ({...p, role:String(p.year || ''), section:'projects'}));
    const all = people.concat(students);
    for (const [section,label] of labels) {
      const inSection = all.filter(p => p.section === section);
      if (!inSection.length) continue;
      const sectionEl = document.createElement('section');
      sectionEl.className = `people-section people-section--${section === 'projects' ? 'project' : section}`;
      if (label) { const h = document.createElement('h2'); h.textContent=label; sectionEl.appendChild(h); }
      for (const p of inSection) {
        const article = document.createElement('article'); article.className='person';
        const portrait = p.image ? `<img class="person-photo" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.imageAlt || p.name)}" loading="lazy">` : (p.imagePlaceholder ? `<div class="person-photo-placeholder" aria-label="Portrait placeholder for ${escapeHTML(p.name)}">Photo to follow</div>` : '');
        const bio = p.description ? `<p class="person-bio">${escapeHTML(p.description)}</p>` : '';
        const link = p.profile ? `<p class="person-profile"><a href="${escapeHTML(p.profile)}" target="_blank" rel="noopener">UCL profile ↗</a></p>` : '';
        article.innerHTML = `${portrait}<div><h3 class="person-name">${escapeHTML(p.name)}${p.year?` <span style="font-weight:400;color:#718394">(${escapeHTML(p.year)})</span>`:''}</h3>${section === 'projects' ? '' : `<p class="person-role">${escapeHTML(p.role || '')}</p>`}${bio}${link}</div>`;
        sectionEl.appendChild(article);
      }
      peopleEl.appendChild(sectionEl);
    }
  }
  const pubsEl = document.getElementById('publication-list');
  if (pubsEl) {
    pubsEl.replaceChildren();
    const pubs = [...(content.publications || [])].sort((a,b)=>(b.year || 0)-(a.year || 0));
    const years = [...new Set(pubs.map(x=>x.year))];
    for (const year of years) {
      const s = document.createElement('section'); s.className='publications-year';
      const heading = document.createElement('h2'); heading.className='pub-year'; heading.textContent=year;
      s.appendChild(heading);
      for (const p of pubs.filter(q=>q.year===year)) {
        const a=document.createElement('article'); a.className='publication';
        const doi = /^10\.\d{4,9}\//.test(p.doi || '') ? `https://doi.org/${encodeURI(p.doi)}` : '';
        a.innerHTML=`<h3 class="publication-title">${doi ? `<a href="${escapeHTML(doi)}" target="_blank" rel="noopener">${escapeHTML(p.title)}</a>` : escapeHTML(p.title)}</h3><p class="publication-authors">${escapeHTML(p.authors)}</p><p class="publication-journal">${escapeHTML(p.journal)}${p.kind ? ` <span class="pub-note">· ${escapeHTML(p.kind)}</span>` : ''}</p>`;
        s.appendChild(a);
      }
      pubsEl.appendChild(s);
    }
  }
  const dialog = document.getElementById('photo-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const img = dialog.querySelector('img'); const caption=dialog.querySelector('p');
    document.querySelectorAll('.gallery-open').forEach(btn=>btn.addEventListener('click',()=>{
      img.src=btn.dataset.full; img.alt=btn.querySelector('img')?.alt || '';
      caption.textContent=btn.dataset.caption || ''; dialog.showModal();
    }));
    dialog.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{ if (e.target===dialog) dialog.close(); });
  }

})();
