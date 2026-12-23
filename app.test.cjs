'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const elements = new Map(), storage = new Map(), handlers = {};
class Element {
  constructor(id) { this.id = id; this._html = ''; this.textContent = ''; this.open = false; this.className = ''; this.classList = {toggle(){},remove(){},contains(){return false}}; }
  set innerHTML(value) { this._html = value; if(this.id==='dialog-body') elements.set('dialog-form',new Element('dialog-form')); }
  get innerHTML(){return this._html}
  showModal(){this.open=true}
  close(){this.open=false}
}
function el(id){if(!elements.has(id)) elements.set(id,new Element(id)); return elements.get(id)}
const document = {getElementById:el,querySelector:el,addEventListener(type,fn){(handlers[type]??=[]).push(fn)},body:el('body')};
const context = {document,console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout(){return 1},clearTimeout(){},scrollTo(){},addEventListener(){},innerWidth:1440,FormData:class{constructor(form){this.values=form.values} get(k){return this.values[k]??null}}};
context.window=context;
vm.createContext(context);
function run(code) {return vm.runInContext(code, context)}
for(const script of ['core.js','app.js'])run(fs.readFileSync(path.join(__dirname,script),'utf8'));
function submit(values){const node=el('dialog-form');node.values=values;el('form-error').textContent='';node.onsubmit({target:node,preventDefault(){}});}
function visible(value){assert.ok(el('view').innerHTML.includes(value),value)}
assert.equal(run('data.demo'),true);visible('Your study dashboard');
for (const page of ['overview','collections','notes','review','quiz','progress','settings']) {run('navigate('+JSON.stringify(page)+')');assert.ok(el('view').innerHTML.length>100);assert.doesNotMatch(el('view').innerHTML,/NaN|undefined/)}
run('deckForm()');submit({title:'Test subject',subject:'CS',description:'Smoke testing',color:'teal',exam:'2026-12-28'});assert.equal(run('getDeck(deckId).title'),'Test subject');visible('Test subject');
run('cardForm(null,deckId)');submit({deck:run('deckId'),front:'What is TCP?',back:'Reliable transport'});assert.equal(run('data.cards.filter(c=>c.deckId===deckId).length'),1);
run('cardForm(null,deckId)');submit({deck:run('deckId'),front:'What is TCP?',back:'Different answer'});assert.match(el('form-error').textContent,/already exists/);assert.equal(run('data.cards.filter(c=>c.deckId===deckId).length'),1);
run('noteForm(null,deckId)');submit({deck:run('deckId'),title:'Network notes',body:'Q: What is UDP?\nA: Connectionless transport.',tags:'networks'});assert.equal(run('data.notes.at(-1).title'),'Network notes');visible('Notes (1)');
run('extractNote(data.notes.at(-1).id)');assert.match(el('dialog-body').innerHTML,/Review extracted cards/);
submit({'include-0':'on','front-0':'What is UDP?','back-0':'Connectionless transport.'});assert.equal(run('data.cards.filter(c=>c.deckId===deckId).length'),2);
run("launchReview('due',deckId)");visible('What is');run("revealCard(); rateCard('Good'); revealCard();rateCard('Good')");visible('Review complete');assert.equal(run('data.cards.filter(c=>c.deckId===deckId&&c.reviews===1).length'),2);
run("var before=JSON.stringify(data.cards.filter(c=>c.deckId===deckId));launchReview('practice',deckId);revealCard();rateCard('Again');revealCard();rateCard('Good');revealCard();rateCard('Good')");visible('Review complete');assert.equal(run('JSON.stringify(data.cards.filter(c=>c.deckId===deckId))===before'),true);
run("quizDeck=deckId;quizMode='mcq';quizCount='5';launchQuiz()");visible('Question');run('selectOption(currentQuestion().options.indexOf(currentQuestion().back));checkAnswer();quizNext();selectOption(currentQuestion().options.indexOf(currentQuestion().back));checkAnswer();quizNext()');visible('100%');assert.equal(run('data.quizzes.at(-1).correct'),2);
run("quizMode='written';launchQuiz();quizSession.text='First response';revealWritten();gradeWritten(true);quizNext();quizSession.text='Second response';revealWritten();gradeWritten(false);quizNext()");visible('50%');assert.equal(run('data.quizzes.at(-1).correct'),1);
run("startFresh()");submit({});assert.equal(run('data.demo'),false);assert.equal(run('data.decks.length'),0);assert.equal(JSON.parse(storage.get('recall-studio-v1')).cards.length,0);visible('Create a collection');
console.log('PASS Mocked UI workflow: navigation, create collection/card/note, duplicate validation, card extraction, scheduled + practice review, MCQ + written quiz, persistence and reset.');
