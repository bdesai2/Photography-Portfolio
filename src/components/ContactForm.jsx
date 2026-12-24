import React, { useEffect, useRef, useState } from 'react';
import { EMAIL, PACKAGES, SITE_URL } from '../data/site';
import { findPhoto } from '../lib/catalog';
import { sized } from '../lib/cloudinary';
import { track } from '../lib/analytics';

const SERVICE = import.meta.env.REACT_APP_EMAILJS_SERVICE_ID;
const TEMPLATE = import.meta.env.REACT_APP_EMAILJS_TEMPLATE_ID;
const KEY = import.meta.env.REACT_APP_EMAILJS_PUBLIC_KEY;

const EMPTY = { name: '', email: '', about: '', message: '' };

export function validate({ name, email, message }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter an email address like name@example.com.';
  if (message.trim().length < 10) errors.message = 'Write a sentence or two about what you need.';
  return errors;
}

const PARK = 'A park to shoot next';

export default function ContactForm({ photoId, about }) {
  const [values, setValues] = useState({ ...EMPTY, about: about === 'park' ? PARK : '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [trap, setTrap] = useState('');
  const form = useRef(null);
  const done = useRef(null);
  const asked = photoId ? findPhoto(photoId) : null;

  useEffect(() => { if (asked) setValues((v) => ({ ...v, about: v.about || 'A photo' })); }, [asked]);
  useEffect(() => { if (status === 'sent') done.current?.focus(); }, [status]);

  const set = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((all) => ({ ...all, [name]: undefined }));
  };
  const check = (e) => {
    const { name, value } = e.target;
    if (value) setErrors((all) => ({ ...all, [name]: validate(values)[name] }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { form.current.elements[first].focus(); return; }
    if (trap) { setStatus('sent'); return; } // only bots fill the hidden field
    setStatus('sending');
    try {
      if (!SERVICE || !TEMPLATE || !KEY) throw new Error('EmailJS is not configured');
      const { default: emailjs } = await import('@emailjs/browser');
      const context = [values.about && `About: ${values.about}`, asked && `Photo: ${asked.photo.title || asked.set.title} ${SITE_URL}${asked.set.path}/${asked.photo.id}`].filter(Boolean).join('\n');
      await emailjs.send(SERVICE, TEMPLATE, {
        from_name: values.name.trim(), from_email: values.email.trim(), to_name: 'Bhargav',
        message: [context, values.message.trim()].filter(Boolean).join('\n\n'),
      }, KEY);
      track('contact_form_submit', { about: values.about });
      setStatus('sent');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    }
  };

  if (status === 'sent') {
    return (
      <div className="form-done" ref={done} tabIndex={-1} role="status">
        <p className="lead">Message sent.</p>
        <p>I'll reply to {values.email}.</p>
      </div>
    );
  }

  const field = (name, label, type) => {
    const props = {
      id: `contact-${name}`, name, value: values[name], onChange: set, onBlur: check, required: true,
      'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    };
    return (
      <div className="field">
        <label htmlFor={props.id}>{label}</label>
        {type === 'area' ? <textarea rows={5} {...props} /> : <input type={type} autoComplete={name} {...props} />}
        {errors[name] && <p className="field-error" id={`contact-${name}-error`}>{errors[name]}</p>}
      </div>
    );
  };

  return (
    <form className="form" onSubmit={submit} noValidate ref={form}>
      {asked && (
        <div className="asked">
          <img src={sized(asked.photo.url, 400)} alt="" />
          <p>You're asking about {asked.photo.title ? <strong>{asked.photo.title}</strong> : `a photo from ${asked.set.title}`}.</p>
        </div>
      )}
      <div className="field-row">
        {field('name', 'Name', 'text')}
        {field('email', 'Email', 'email')}
      </div>
      <div className="field">
        <label htmlFor="contact-about">What's it about?</label>
        <select id="contact-about" name="about" value={values.about} onChange={set}>
          <option value="">Choose one, if it helps</option>
          {PACKAGES.map((p) => <option key={p.id}>{p.name}</option>)}
          <option>A photo</option>
          <option>{PARK}</option>
          <option>Something else</option>
        </select>
      </div>
      {field('message', 'Message', 'area')}
      <div className="trap" aria-hidden="true">
        <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
      </div>
      {status === 'failed' && <p className="form-failed" role="alert">Your message didn't send. Try again, or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
      <button className="button" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
