import {Input, Button, Select, SelectItem, Textarea} from "@heroui/react";

import React, { useState, useEffect, useRef } from 'react';
import {Spinner} from "@heroui/react";
import { HandThumbUpIcon, XCircleIcon } from '@heroicons/react/24/solid';

import useGTMEvent from '../../hooks/useGTMEvent';

import styles from './ContactModule.module.scss'

export default function ContactModule() {
  const pushGTMEvent = useGTMEvent();
  const [isFormInteracted, setIsFormInteracted] = useState(false);
  const [isSuccess, setIsSuccess] = useState(null);

  const recaptchaPromise = useRef(null);

  // Loads reCAPTCHA once and resolves when it is ready. Called when any field gets focus
  // and again on submit, so a visitor who never focused the name field can still send.
  const loadRecaptcha = () => {
    if (!recaptchaPromise.current) {
      recaptchaPromise.current = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`;
        script.async = true;
        script.onload = () => window.grecaptcha.ready(() => resolve(window.grecaptcha));
        script.onerror = () => {
          recaptchaPromise.current = null;
          reject(new Error('reCAPTCHA failed to load'));
        };
        document.body.appendChild(script);
      });
      recaptchaPromise.current.catch(() => {});
    }
    return recaptchaPromise.current;
  };

  const [formData, setFormData] = useState({
      name: '',
      email: '',
      message: '',
      subject: '',
      honeypot: '',
    });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responseMessage, setResponseMessage] = useState(false);
    
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    //Mark the form as interacted with on change
    setIsFormInteracted(true);
  };
    
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setIsSuccess(null);

    try {

    const grecaptcha = await loadRecaptcha();
    const recaptchaToken = await grecaptcha.execute(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY, { action: 'submit' });

    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        ...formData,
        recaptchaToken}),
    });

    const result = await response.json();

    if (response.ok) {
      // Continue with form submission
      setResponseMessage('Meddelandet har skickats!');
      setIsSuccess(true);

      //Set form as no longer to interact with after submit
      setIsFormInteracted(false);

      pushGTMEvent('form_submission', {
        form_name: 'contact_form',
        form_subject: formData.subject,
      });
    } else {
      setResponseMessage(result.error);
      setIsSuccess(false);
    }

  } catch (error) {
      setResponseMessage('Det gick inte att skicka meddelandet. Försök igen.');
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
  }

}

//The form counts as abandoned if it has been interacted with but the visitor leaves without sending it.
useEffect(() => {
  const handleBeforeUnload = () => {
    if (isFormInteracted) {
      pushGTMEvent('form_abandonment', {
        form_name: 'contact_form',
        fields_filled: ['name', 'email', 'subject', 'message'].filter((field) => formData[field]).join(','),
      });
    }
  };

  window.addEventListener('beforeunload', handleBeforeUnload);

  return () => {
    window.removeEventListener('beforeunload', handleBeforeUnload);
  };
}, [isFormInteracted, formData, pushGTMEvent]);

const buttonContent = isSubmitting ? (
  <>
    <Spinner size="sm" color="default" />
  </>
) : isSuccess === true ? (
  <>
    <HandThumbUpIcon className="w-5 h-5 md:w-7 md:h-7 text-black" /> 
  </>
) : isSuccess === false ? (
  <>
    <XCircleIcon className="w-5 h-5 md:w-7 md:h-7 text-white" /> 
  </>
) : (
  'Skicka'
);

const btnState = isSuccess === true ? 'button_success' : isSuccess === false ? 'button_fail' : '';
    
    return(
        <form id="contact_form" className={`${styles.contact_form_wrap} grid grid-cols-1 py-5 md:grid-cols-2 md:gap-x-8 w-full`} onSubmit={handleSubmit} onFocus={loadRecaptcha}>
            <div className="w-full">

            <input type="text" name="honeypot" value={formData.honeypot} style={{ display: 'none' }} onChange={handleChange} tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <Input value={formData.name} id="name" type="text" name="name" label="Namn" labelPlacement="inside" variant="bordered" classNames={{label: ["contact_form_label", "group-data-[focus=true]:text-gray-400"], inputWrapper: ["contact_form_bg", "focus-within:!border-white"]}} className="py-2" onChange={handleChange} required />

            <Input value={formData.email} id="email" type="email" label="Email" name="email" labelPlacement="inside" variant="bordered" classNames={{label: ["contact_form_label", "group-data-[focus=true]:text-gray-400"], inputWrapper: ["contact_form_bg", "focus-within:!border-white"]}} className="py-2" onChange={handleChange} required />

            <Select value={formData.subject} id="subject" labelPlacement="inside" name="subject" label="Ärende" variant="bordered" classNames={{label: ["contact_form_label", "group-data-[filled=true]:text-gray-400"], inputWrapper: "focus-within:!border-white", value: "text-white",  trigger: ["contact_form_select_bg", "group-data-[filled=true]:border-white"], popoverContent: ["select_popout_bg", "focus-within:!border-white"], listbox: "group-data-[focus=true]:text-gray-400" }} className="py-2" onChange={handleChange} required>
                <SelectItem classNames={{base: "data-[selectable=true]:focus:bg-purple-200"}} key="Samarbete" value="Samarbete">Samarbete</SelectItem>
                <SelectItem classNames={{base: "data-[selectable=true]:focus:bg-purple-200"}} key="Rekrytering" value="Rekrytering">Rekrytering</SelectItem>
                <SelectItem classNames={{base: "data-[selectable=true]:focus:bg-purple-200"}} key="Övrigt" value="Övrigt">Övrigt</SelectItem>
            </Select>
            </div>
            <div className="w-full md:h-full">
                <Textarea value={formData.message} id="message" name="message" label="Meddelande" labelPlacement="inside" variant="bordered" classNames={{label: ["contact_form_label", "group-data-[focus=true]:text-gray-400"], inputWrapper: ["contact_form_bg", "focus-within:!border-white", "textarea", "text-base"]}}  className="py-2 h-full text-base" onChange={handleChange} required />
            </div>

            <div className="flex pt-5 col-span-1 md:col-start-2 w-full justify-end items-center flex-row-reverse md:flex-row">
            {<p className="response_msg ps-5 text-base md:pe-5">{responseMessage}</p>}
            <Button className={`${btnState} button_base button_primary btn_internal py-2 px-4 w-full md:w-auto`} type="submit" disabled={isSubmitting || isSuccess === true} auto>{buttonContent}</Button>
            </div>
        </form>
    )
}