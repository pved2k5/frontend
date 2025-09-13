import React, { useEffect, useState } from 'react';
import styles from "./RoiForm.module.scss";
import { apiClient } from "../../services/apiClient";
import ReCAPTCHA from 'react-google-recaptcha'

type FieldType =
  | 'processed_text'
  | 'textfield'
  | 'webform_terms_of_service'
  | 'webform_actions'
  | 'item';

interface Field {
  Type: FieldType;
  FieldName: string;
  Label: string;
  PlaceHolder: string;
  Size: number;
}

interface ErrorRule {
  Key: string;
  Value: string;
  ErrorMessage: string | null;
}

interface ErrorItem {
  FieldListKey: string;
  FieldList: ErrorRule[];
}

interface FormItem {
  Title: string;
  FieldList: Field[];
  ErrorList: ErrorItem[];
}

type RoiFormsProps = {
  api: string;
  ssr?: boolean;
};

const RoiForms: React.FC<RoiFormsProps> = ({ api }) => {
  const [formItem, setFormItem] = useState<FormItem | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [queryParams, setQueryParams] = useState<{ [key: string]: string }>({});

  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const handleCaptchaChange = (token: string | null) => {
    setCaptchaToken(token)
  }

  // const router = useRouter();
  // const { id, source } = router.query;

  useEffect(() => {
    const fetchForm = async () => {
      try {
      // ✅ Extract query params from `api` prop
      const url = new URL(api, window.location.origin);
      const params: { [key: string]: string } = {};
      url.searchParams.forEach((value, key) => {
        params[key] = value;
      });

      setQueryParams(params); // Store query params for later use

        const res = await fetch(api);
        if (!res.ok) throw new Error(`Failed to fetch form: ${res.status}`);
        const json = await res.json();

        if (json?.Data?.Items?.length > 0) {
          setFormItem(json.Data.Items[0]);
        } else {
          throw new Error('Form data missing or malformed');
        }
      } catch (err: any) {
        setFetchError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [api]);

  const validate = (): boolean => {
    if (!formItem) return true;

    const newErrors: Record<string, string> = {};

    formItem.ErrorList.forEach((errItem) => {
      const value = formData[errItem.FieldListKey];

      errItem.FieldList.forEach((rule) => {
        if (rule.Key === 'IsRequired' && rule.Value === 'true' && !value) {
          newErrors[errItem.FieldListKey] = rule.ErrorMessage || 'Required';
        }

        if (rule.Key === 'Pattern' && value) {
          const pattern = new RegExp(rule.Value);
          if (!pattern.test(value)) {
            newErrors[errItem.FieldListKey] = rule.ErrorMessage || 'Invalid format';
          }
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const { name, value, type } = target;

    if (type === 'checkbox') {
      const input = target as HTMLInputElement;
      setFormData({
        ...formData,
        [name]: input.checked,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      alert('Please complete the CAPTCHA')
      return
    }
    if (validate()) {

      const submissionData = {
        formFields: formData,
        queryParams: queryParams
      };

      try {
        const response = await apiClient("api/postContent/V1/webform?_format=json&name=webform_submission&id=contact", {
          method: "POST",
          body: JSON.stringify({captchaToken, submissionData}),
        });

        // 🔍 Use the result here
        const message = response?.data;
        console.log("Submission successful. Message:", message);

      } catch (error) {
        console.error("Form submission failed:", error);
        alert("Something went wrong while submitting the form.");
      }

      /*  const response = apiClient("api/postContent/V1/webform?_format=json&name=webform_submission&id=contact", {
        method: "POST",
        body: JSON.stringify(submissionData),
      });
           console.log("Submission data:", submissionData);
           console.log("Submission successful:", response); */

      // console.log('Form submitted:', formData);
      // TODO: Post formData to server or handle as needed

      //   apiClient(api).then(() => {


    }
  };

  const renderField = (field: Field) => {
    const commonProps = {
      name: field.FieldName,
      placeholder: field.PlaceHolder,
      value: formData[field.FieldName] || '',
      onChange: handleChange,
    };

    switch (field.Type) {
      case 'processed_text':
        return <p key={field.FieldName}>{field.Label}</p>;

      case 'textfield':
        return (
          <div key={field.FieldName} className={styles.formGroup}>
            <label htmlFor={field.FieldName}>{field.Label}</label>
            <input type="text" {...commonProps} />
            {errors[field.FieldName] && (
              <p style={{ color: 'red' }}>{errors[field.FieldName]}</p>
            )}
          </div>
        );

      case 'webform_terms_of_service':
        return (
          <div key={field.FieldName} style={{ marginBottom: '1rem' }}>
            <label>
              <input
                type="checkbox"
                name={field.FieldName}
                checked={!!formData[field.FieldName]}
                onChange={handleChange}
              />
              &nbsp; I accept the terms and conditions
            </label>
            {errors[field.FieldName] && (
              <p style={{ color: 'red' }}>{errors[field.FieldName]}</p>
            )}
          </div>
        );

      case 'webform_actions':
        return (
          <div key={field.FieldName} >
            <button type="submit" className={styles.submitButton} disabled={!captchaToken}>Submit</button>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) return <p>Loading form...</p>;
  if (fetchError) return <p style={{ color: 'red' }}>{fetchError}</p>;
  if (!formItem) return <p>No form data available.</p>;

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}>
      <h2>{formItem.Title}</h2>
      {formItem.FieldList.map((field) => renderField(field))}
      <ReCAPTCHA
        sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
        onChange={handleCaptchaChange}
      />
    </form>
  );
};

export default RoiForms;
