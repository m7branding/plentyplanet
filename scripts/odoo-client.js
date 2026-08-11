'use strict';

// Minimal Odoo JSON-RPC client (https://www.odoo.com/documentation/latest/developer/reference/external_api.html)
// Config is read from environment variables so no credentials ever live in the repo:
//   ODOO_URL       e.g. https://plenty-planet.odoo.com
//   ODOO_DB        database name (defaults to the URL's subdomain)
//   ODOO_LOGIN     account email
//   ODOO_PASSWORD  account password (NOT an API key long-hex string — the login form and
//                  JSON-RPC `login` call both expect the real account password)

class OdooClient {
  constructor({ url, db, login, password } = {}) {
    this.url = (url || process.env.ODOO_URL || '').replace(/\/+$/, '');
    this.db = db || process.env.ODOO_DB || this._guessDb(this.url);
    this.login = login || process.env.ODOO_LOGIN;
    this.password = password || process.env.ODOO_PASSWORD;
    this.uid = null;

    if (!this.url || !this.login || !this.password) {
      throw new Error(
        'Missing Odoo connection details. Set ODOO_URL, ODOO_LOGIN and ODOO_PASSWORD ' +
        '(and optionally ODOO_DB) in the environment before running this script.'
      );
    }
  }

  _guessDb(url) {
    const m = /^https?:\/\/([^./]+)\./.exec(url || '');
    return m ? m[1] : undefined;
  }

  async _call(service, method, args) {
    const res = await fetch(`${this.url}/jsonrpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'call',
        params: { service, method, args },
        id: Date.now(),
      }),
    });
    const json = await res.json();
    if (json.error) {
      const msg = json.error.data?.message || json.error.message || JSON.stringify(json.error);
      throw new Error(`Odoo RPC error (${service}.${method}): ${msg}`);
    }
    return json.result;
  }

  async authenticate() {
    this.uid = await this._call('common', 'login', [this.db, this.login, this.password]);
    if (!this.uid) {
      throw new Error('Authentication failed: Odoo returned no uid. Check ODOO_DB/ODOO_LOGIN/ODOO_PASSWORD.');
    }
    return this.uid;
  }

  async execute(model, method, args = [], kwargs = {}) {
    if (!this.uid) await this.authenticate();
    return this._call('object', 'execute_kw', [this.db, this.uid, this.password, model, method, args, kwargs]);
  }

  searchRead(model, domain = [], fields = [], opts = {}) {
    return this.execute(model, 'search_read', [domain, fields], opts);
  }

  write(model, ids, values) {
    return this.execute(model, 'write', [ids, values]);
  }

  create(model, values) {
    return this.execute(model, 'create', [values]);
  }
}

module.exports = { OdooClient };
