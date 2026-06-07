const forge = require('node-forge');
const fs = require('fs');
const pki = forge.pki;

console.log('Generating keys...');
const keys = pki.rsa.generateKeyPair(2048);
console.log('Generating certificate...');

const cert = pki.createCertificate();
cert.publicKey = keys.publicKey;
cert.serialNumber = '01';
cert.validity.notBefore = new Date();
cert.validity.notAfter = new Date();
cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10);

const attrs = [{
  name: 'commonName',
  value: 'STBLink Local Certificate'
}, {
  name: 'organizationName',
  value: 'STBAcademy'
}];
cert.setSubject(attrs);
cert.setIssuer(attrs);
cert.setExtensions([{
  name: 'basicConstraints',
  cA: true
}, {
  name: 'subjectAltName',
  altNames: [{
    type: 2, // dNSName
    value: 'localhost'
  }, {
    type: 7, // iPAddress
    ip: '127.0.0.1'
  }]
}]);

// Self-sign certificate
cert.sign(keys.privateKey, forge.md.sha256.create());

console.log('Saving certificates...');
const pemCert = pki.certificateToPem(cert);
const pemKey = pki.privateKeyToPem(keys.privateKey);

fs.writeFileSync('cert.pem', pemCert);
fs.writeFileSync('key.pem', pemKey);
// Guardar como .crt para que Windows lo reconozca
fs.writeFileSync('root.crt', pemCert);

console.log('Done!');
