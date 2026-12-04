// Colors measured from the reference deck. Each becomes a Figma variable named deck/<key>.
export const COLORS = {
  canvas:'#ffffff', ink:'#000000', text:'#37352f', soft:'#5f5e5b', mute:'#8f8d89', faint:'#a8a6a2', dark:'#191918',
  line:'#e9e9e7', edge:'#00000014', card:'#f6f5f4', pill:'#f1f1ef', hover:'#efeeec', side:'#f9f8f7', bar:'#f7f6f3', dot:'#dcdbd8',
  link:'#2563eb', check:'#2eaa5c', accent:'#d97757', glass:'#ffffff99',
  yellow:'#ffc95e', green:'#79eb92', pink:'#ff83dd', blue:'#75bfff', orange:'#ff9c52', red:'#ff7d6c', purple:'#c78eff', teal:'#3ec2be',
  'tag/gray':'#e5e4e3', 'tag/red':'#ffd8d3', 'tag/orange':'#ffe1cb', 'tag/yellow':'#ffefcf', 'tag/green':'#d7f9de', 'tag/teal':'#c5edeb', 'tag/blue':'#d6ecff', 'tag/purple':'#eeddff', 'tag/pink':'#ffdaf5',
  'on/gray':'#4c4b49', 'on/red':'#733831', 'on/orange':'#734625', 'on/yellow':'#6b5320', 'on/green':'#366a42', 'on/teal':'#1f5f5c', 'on/blue':'#355673', 'on/purple':'#553a73', 'on/pink':'#73345f',
};

// Color sweeps for the painterly stages. setup.js bakes each into a fill style named Deck/<key>.
export const GRADIENTS = {
  forest:['#1f8a5a','#3ec2be','#79eb92','#ff6a48'], dusk:['#ff9c52','#ff83bb','#d08bea','#75b4ff'],
  sky:['#2e70d6','#75bfff','#93b4ff','#c78fff'], violet:['#7a4fd6','#c78eff','#ff8fd9'],
  ember:['#e8562f','#ff9c52','#ffc95e'], teal:['#137a74','#3ec2be','#79eb92'],
  mint:['#1f8f4e','#4ccb6e','#93e89a'], stone:['#8f8c86','#c9c6bf','#e6e2da'],
};
