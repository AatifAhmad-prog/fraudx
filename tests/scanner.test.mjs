import test from 'node:test';
import assert from 'node:assert/strict';
import {analyse,modes} from '../frontend/lib/scanner.ts';
for(const m of modes) test(`warning indicators: ${m.id}`,()=>assert.ok(analyse(m.id,m.sample).findings.length));
test('ordinary message has no strong indicators',()=>assert.equal(analyse('message','Meeting tomorrow at 10.').score,0));
test('invalid link rejected',()=>assert.throws(()=>analyse('link','not a link')));
test('FTP rejected',()=>assert.throws(()=>analyse('link','ftp://example.com')));
test('score is bounded',()=>assert.ok(analyse('message','OTP urgent fee digital arrest collect request cashback KYC').score<=100));

test('reported digital arrest transcript triggers high warning across modes',()=>{
  const transcript='I am calling from the cyber police. Your Aadhaar is linked to illegal activity. Transfer money to a safe account immediately to avoid arrest.';
  for(const mode of ['call','message']) {
    const result=analyse(mode,transcript);
    assert.equal(result.level,'High warning');
    assert.ok(result.findings.some(f=>f.label==='Possible authority impersonation'));
    assert.ok(result.findings.some(f=>f.label==='Money demand linked to an arrest threat'));
  }
});
test('ordinary police-related message does not trigger high warning',()=>assert.equal(analyse('call','The police station is open tomorrow. Please visit the reception desk.').score,0));
test('ordinary payment without threats does not trigger coercion warning',()=>assert.equal(analyse('message','Please transfer money for the shared lunch.').score,0));
test('reported job scam keeps high warning',()=>assert.equal(analyse('job','Congratulations! You are selected for a work-from-home job paying ₹65,000 per month. Pay ₹2,500 registration fee immediately.').level,'High warning'));

test('reported synthetic financial verification URL triggers caution',()=>{
  const result=analyse('link','https://bank-secure-kyc.example/verify-account');
  assert.equal(result.score,47);
  assert.equal(result.level,'Use caution');
  assert.ok(result.findings.some(f=>f.label==='Suspicious financial verification URL pattern'));
});
test('ordinary HTTPS URL without suspicious patterns remains low',()=>assert.equal(analyse('link','https://www.example.org/about').score,0));
test('ordinary account path alone does not trigger combined warning',()=>assert.ok(!analyse('link','https://bank.example/account').findings.some(f=>f.label==='Suspicious financial verification URL pattern')));
test('HTTP financial verification pattern triggers high warning',()=>assert.equal(analyse('link','http://bank-secure-kyc.example/verify-account').level,'High warning'));
test('shortener matches exact hostname only',()=>{
  assert.ok(analyse('link','https://bit.ly/example').findings.some(f=>f.label==='Shortened URL'));
  assert.ok(!analyse('link','https://bit.ly.example.org/about').findings.some(f=>f.label==='Shortened URL'));
});

test('advance payment to redeem a prize raises a high warning',()=>{
  const result=analyse('message','Hello you are selected for a winner prize firstly you have to pay Rs50000 to redeem that prize.');
  assert.equal(result.level,'High warning');
  assert.ok(result.findings.some(f=>f.label==='Payment required to claim a prize'));
});
test('prize announcements and advice against paying do not trigger the advance-payment rule',()=>{
  for(const text of ['You won a prize.','Never pay to claim your prize.']){
    assert.equal(analyse('message',text).score,0);
  }
});
