export const modes = [
    { id: 'message', label: 'Messages', icon: '✉', title: 'Suspicious messages', description: 'Spot pressure tactics and requests for sensitive details in SMS and WhatsApp messages.', sample: 'URGENT: Your bank account will be blocked today. Share your OTP immediately to update KYC.', placeholder: 'Paste a suspicious message here…' },
    { id: 'link', label: 'Links', icon: '↗', title: 'Suspicious links', description: 'Inspect visible URL warning signs without visiting the destination.', sample: 'http://bank-kyc-update.example/verify?password=reset', placeholder: 'Paste a URL here…' },
    { id: 'payment', label: 'UPI & payments', icon: '₹', title: 'Payment requests', description: 'Recognise suspicious collect requests and advance-fee patterns.', sample: 'Congratulations! Receive ₹5,000 cashback. Accept the collect request and enter your UPI PIN to receive money.', placeholder: 'Paste payment instructions or describe a request…' },
    { id: 'job', label: 'Job offers', icon: '▣', title: 'Fake job offers', description: 'Check recruitment messages for registration fees, pressure and unrealistic promises.', sample: 'Work from home! Guaranteed salary ₹45,000. Pay a registration fee to secure your job today.', placeholder: 'Paste the job offer or recruitment message…' },
    { id: 'call', label: 'Calls', icon: '◉', title: 'Fraudulent calls', description: 'Describe a suspicious call or paste a transcript for warning signs.', sample: 'Police officer here. You are under digital arrest. Transfer money immediately and do not tell anyone.', placeholder: 'Describe what the caller said…' },
];
const patterns = [
    { re: /\botp\b|one.time password|\bupi pin\b|\bpassword\b|\bcvv\b|\u0913\u091F\u0940\u092A\u0940|\u0913\u091F\u0940\u092A\u0940|\u092A\u093E\u0938\u0935\u0930\u094D\u0921|\u092F\u0942\u092A\u0940\u0906\u0908\s*\u092A\u093F\u0928/i, finding: { label: 'Sensitive credentials mentioned', weight: 35, detail: 'Never share OTPs, PINs or passwords with someone who contacts you.' } },
    { re: /urgent|immediately|blocked|suspend|within \d+|today|last chance|\u0924\u0941\u0930\u0902\u0924|\u091C\u0932\u094D\u0926\u0940|\u092C\u0902\u0926\s*\u0939\u094B\s*\u091C\u093E|\u092C\u094D\u0932\u0949\u0915\s*\u0939\u094B|aaj\s+block|band\s+ho\s+jayega|turant|jaldi\s+karo/i, finding: { label: 'Urgency or pressure', weight: 20, detail: 'Scammers often pressure you to act before verifying a request.' } },
    { re: /registration fee|advance fee|security deposit|processing fee|pay.{0,20}fee|\u0930\u091C\u093F\u0938\u094D\u091F\u094D\u0930\u0947\u0936\u0928\s*\u092B\u0940\u0938|\u0905\u0917\u094D\u0930\u093F\u092E\s*\u092D\u0941\u0917\u0924\u093E\u0928|paise\s+jama\s+karo|fees?\s+bharo/i, finding: { label: 'Upfront payment request', weight: 30, detail: 'Verify independently before paying a fee to receive an offer or benefit.' } },
    { re: /collect request|enter.{0,25}pin.{0,25}receive|scan.{0,20}qr.{0,30}receive/i, finding: { label: 'Suspicious payment instructions', weight: 35, detail: 'Entering a UPI PIN authorises a payment; it is not needed to receive money.' } },
    { re: /digital arrest|do not tell anyone|money laundering|(?:avoid|prevent|face|threat(?:en(?:ed|ing)?|s)?(?: of)?)\s+(?:an?\s+)?arrest|(?:you|your family)\s+(?:will|may)\s+be\s+arrested|\u0921\u093F\u091C\u093F\u091F\u0932\s*\u0905\u0930\u0947\u0938\u094D\u091F|\u0917\u093F\u0930\u092B\u094D\u0924\u093E\u0930\s*\u0915\u0930|\u0915\u093F\u0938\u0940\s*\u0915\u094B\s*\u092E\u0924\s*\u092C\u0924\u093E|giraftar\s+kar|kisi\s+ko\s+mat\s+batana/i, finding: { label: 'Intimidation or isolation', weight: 40, detail: 'Contact authorities independently; do not transfer money under threat.' } },
    { re: /guaranteed salary|cashback|lottery|congratulations|guaranteed return|\u0915\u0948\u0936\u092C\u0948\u0915|\u0932\u0949\u091F\u0930\u0940|\u0907\u0928\u093E\u092E\s*\u091C\u0940\u0924|inaam\s+jeeta|paise\s+jeete/i, finding: { label: 'Reward or guaranteed benefit', weight: 15, detail: 'Unexpected rewards and guaranteed offers warrant independent verification.' } },
    { re: /kyc|verify your account|bank account|\u092C\u0948\u0902\u0915\s*\u0916\u093E\u0924\u093E|\u0915\u0947\u0935\u093E\u0908\u0938\u0940|\u0916\u093E\u0924\u093E\s*\u0938\u0924\u094D\u092F\u093E\u092A\u0928|bank\s+khata/i, finding: { label: 'Account verification language', weight: 12, detail: 'Use the official bank app or independently obtained contact information.' } },
];
export function analyse(mode, input) {
    const text = input.trim();
    const findings = patterns.flatMap(p => { const match = text.match(p.re); return match ? [{ ...p.finding, excerpt: match[0] }] : []; });
    // A prize tied to a payment is a stronger signal than either phrase alone.
    const payToRedeem = /\b(?:pay|send|transfer|deposit)\b[^.!?\n]{0,65}\b(?:to|before you can)\s+(?:claim|redeem|receive|collect|unlock)\b[^.!?\n]{0,35}\b(?:prize|winnings|reward|jackpot)\b/ig;
    for (const match of text.matchAll(payToRedeem)) {
        const prefix = text.slice(Math.max(0, match.index - 40), match.index);
        if (/\b(?:never|not|don't|do not|no need to|without having to)\s*$/i.test(prefix))
            continue;
        findings.push({ label: 'Payment required to claim a prize', excerpt: match[0], weight: 65, detail: 'The sender asks for money before releasing a prize. Verify the offer independently before making any payment.' });
        break;
    }
    // Recognise related warning signs across sentences, not just adjacent words.
    const authority = /\b(?:police|cyber cell|cyber police|cbi|customs|law enforcement|court|government officer)\b/i.test(text);
    const claim = /\b(?:calling from|(?:i am|i'm|we are|we're)\s+(?:an?\s+)?(?:police|officer|from)|officer here|on behalf of|this is the)\b/i.test(text);
    const allegation = /\b(?:illegal activity|criminal activity|money laundering|digital arrest|arrest|criminal case|under investigation)\b/i.test(text);
    const identity = /\b(?:aadhaar|aadhar|identity|passport)\b/i.test(text);
    const transfer = /\b(?:transfer|send|deposit|pay)\b[^.!?\n]{0,80}\b(?:money|funds|amount|rupees|account)\b|\b(?:safe|secure|verification) account\b/i.test(text);
    if (authority && (claim || (identity && allegation && transfer))) {
        findings.push({ label: 'Possible authority impersonation', weight: 30, detail: 'A caller claiming to be an authority cannot establish their identity through a threat. Contact the agency using an independently verified number.' });
    }
    if (transfer && allegation && (authority || /\bdigital arrest\b/i.test(text))) {
        findings.push({ label: 'Money demand linked to an arrest threat', weight: 35, detail: 'Do not transfer money to a supposed safe or verification account. End the call and independently verify the claim.' });
    }
    if (mode === 'link') {
        let url;
        try {
            url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
        }
        catch {
            throw new Error('Enter a valid HTTP or HTTPS URL.');
        }
        if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.') || /\s/.test(text) || /^[a-z][a-z\d+.-]*:\/\//i.test(text) && !/^https?:\/\//i.test(text))
            throw new Error('Enter a valid HTTP or HTTPS URL.');
        if (url.protocol === 'http:')
            findings.push({ label: 'Unencrypted HTTP URL', weight: 20, detail: 'HTTP does not provide HTTPS transport encryption.' });
        if (url.username || url.password || /xn--|(?:\d{1,3}\.){3}\d{1,3}/i.test(url.hostname) || url.hostname.split('.').length > 4)
            findings.push({ label: 'Unusual URL structure', weight: 25, detail: 'Inspect the actual hostname; it may obscure the destination.' });
        const host = url.hostname.toLowerCase().replace(/\.$/, '');
        const hostTokens = host.split(/[.\-]/);
        const accountTheme = hostTokens.some(token => /^(bank|banking|payment|payments|upi|wallet|paytm|phonepe|sbi|hdfc|icici)$/.test(token));
        const verificationTheme = hostTokens.some(token => /^(secure|security|kyc|verify|verification|login|update|reset|account|auth)$/.test(token));
        const verificationPath = /(?:^|[\/_-])(?:verify|verification|kyc|login|signin|reset|update|account|auth|password)(?:$|[\/_-])/i.test(url.pathname);
        // A combined hostname and path pattern is a warning, not a reputation verdict.
        if (accountTheme && verificationTheme && verificationPath) {
            findings.push({ label: 'Suspicious financial verification URL pattern', weight: 35, detail: 'The hostname combines financial and verification terms, and the path requests account-related activity. This can imitate a legitimate service. Do not open it from the message; use the official app or an independently verified address.' });
        }
        if (['bit.ly', 'tinyurl.com', 't.co'].includes(host))
            findings.push({ label: 'Shortened URL', weight: 15, detail: 'A shortened link may hide its final destination.' });
    }
    const score = Math.min(100, findings.reduce((sum, f) => sum + f.weight, 0));
    return { score, findings, level: score >= 60 ? 'High warning' : score >= 25 ? 'Use caution' : 'No strong indicators', action: mode === 'link' ? 'Do not open an unexpected link or enter credentials. Check the actual destination through an independently verified official channel. URL patterns alone cannot establish whether a site is safe or malicious.' : score >= 60 ? 'Do not pay, share credentials or follow instructions. Verify through an official channel.' : 'Verify the sender and context independently before taking action.' };
}
