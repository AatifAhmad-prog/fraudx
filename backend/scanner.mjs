export const modes = [
    { id: 'message', label: 'Messages', icon: '✉', title: 'Suspicious messages', description: 'Spot pressure tactics and requests for sensitive details in SMS and WhatsApp messages.', sample: 'URGENT: Your bank account will be blocked today. Share your OTP immediately to update KYC.', placeholder: 'Paste a suspicious message here…' },
    { id: 'link', label: 'Links', icon: '↗', title: 'Suspicious links', description: 'Inspect visible URL warning signs without visiting the destination.', sample: 'http://bank-kyc-update.example/verify?password=reset', placeholder: 'Paste a URL here…' },
    { id: 'payment', label: 'UPI & payments', icon: '₹', title: 'Payment requests', description: 'Recognise suspicious collect requests and advance-fee patterns.', sample: 'Congratulations! Receive ₹5,000 cashback. Accept the collect request and enter your UPI PIN to receive money.', placeholder: 'Paste payment instructions or describe a request…' },
    { id: 'job', label: 'Job offers', icon: '▣', title: 'Fake job offers', description: 'Check recruitment messages for registration fees, pressure and unrealistic promises.', sample: 'Work from home! Guaranteed salary ₹45,000. Pay a registration fee to secure your job today.', placeholder: 'Paste the job offer or recruitment message…' },
    { id: 'call', label: 'Calls', icon: '◉', title: 'Fraudulent calls', description: 'Describe a suspicious call or paste a transcript for warning signs.', sample: 'Police officer here. You are under digital arrest. Transfer money immediately and do not tell anyone.', placeholder: 'Describe what the caller said…' },
];
const patterns = [
    { re: /\botp\b|one.time password|\bupi pin\b|\bpassword\b|\bcvv\b/i, finding: { label: 'Sensitive credentials mentioned', weight: 35, detail: 'Never share OTPs, PINs or passwords with someone who contacts you.' } },
    { re: /urgent|immediately|blocked|suspend|within \d+|today|last chance/i, finding: { label: 'Urgency or pressure', weight: 20, detail: 'Scammers often pressure you to act before verifying a request.' } },
    { re: /registration fee|advance fee|security deposit|processing fee|pay.{0,20}fee/i, finding: { label: 'Upfront payment request', weight: 30, detail: 'Verify independently before paying a fee to receive an offer or benefit.' } },
    { re: /collect request|enter.{0,25}pin.{0,25}receive|scan.{0,20}qr.{0,30}receive/i, finding: { label: 'Suspicious payment instructions', weight: 35, detail: 'Entering a UPI PIN authorises a payment; it is not needed to receive money.' } },
    { re: /digital arrest|police.{0,40}transfer|do not tell anyone|money laundering/i, finding: { label: 'Intimidation or isolation', weight: 40, detail: 'Contact authorities independently; do not transfer money under threat.' } },
    { re: /guaranteed salary|cashback|lottery|congratulations|guaranteed return/i, finding: { label: 'Reward or guaranteed benefit', weight: 15, detail: 'Unexpected rewards and guaranteed offers warrant independent verification.' } },
    { re: /kyc|verify your account|bank account/i, finding: { label: 'Account verification language', weight: 12, detail: 'Use the official bank app or independently obtained contact information.' } },
];
export function analyse(mode, input) {
    const text = input.trim();
    const findings = patterns.filter(p => p.re.test(text)).map(p => p.finding);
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
        if (/bit\.ly|tinyurl\.com|t\.co$/i.test(url.hostname))
            findings.push({ label: 'Shortened URL', weight: 15, detail: 'A shortened link may hide its final destination.' });
    }
    const score = Math.min(100, findings.reduce((sum, f) => sum + f.weight, 0));
    return { score, findings, level: score >= 60 ? 'High warning' : score >= 25 ? 'Use caution' : 'No strong indicators', action: score >= 60 ? 'Do not pay, share credentials or follow instructions. Verify through an official channel.' : 'Verify the sender and context independently before taking action.' };
}
