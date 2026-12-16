// Contact and pre-registration forms: opens the visitor's mail application (no data is uploaded).
for(const form of document.querySelectorAll('[data-mailto-form]')){
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;
    const data=new FormData(form);const kind=form.dataset.formKind||'Message depuis le site AT+';
    const lines=[`Type de demande : ${kind}`,'',...Array.from(data.entries()).map(([key,value])=>`${key} : ${value}`),'','Envoyé depuis le site AT+.'];
    const subject=encodeURIComponent(`AT+ — ${kind}`);const body=encodeURIComponent(lines.join('\n'));
    window.location.href=`mailto:toujoursplus1000@gmail.com?subject=${subject}&body=${body}`;
    window.atplusToast?.('Votre messagerie va s’ouvrir avec le message préparé.');
  });
}
