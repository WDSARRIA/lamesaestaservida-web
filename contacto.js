const copyEmail=document.getElementById('copyEmail')
const result=document.getElementById('copyResult')
const address=copyEmail.previousElementSibling
copyEmail.hidden=false
copyEmail.addEventListener('click',async()=>{
 try{
  await navigator.clipboard.writeText(address.textContent)
  result.textContent='Correo copiado.'
 }catch{
  const selection=window.getSelection()
  selection.selectAllChildren(address)
  result.textContent='Dirección seleccionada. Usa la opción Copiar de tu dispositivo.'
 }
})
