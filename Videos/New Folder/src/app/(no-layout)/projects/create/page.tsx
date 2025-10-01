'use client';
import DynamicForm, { DynamicArrayForm } from '@/components/organism/forms/dynamic';
import { FormField } from '@/interface/form.dto';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { Button } from '@/components/molecule/button';
import { Bolt, Check, Trash2 } from 'lucide-react';
import customFetch from '@/service/https';
import Link from 'next/link';
import Image from 'next/image';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/molecule/dropdown-menu';
import StageProgress from '@/components/atom/stageProgress';
import { Input } from '@/components/molecule/input';
import { createProgram } from '@/service/programs';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { FileUpload } from '@/components/molecule/file-upload';
import { env } from '../../../../../env';

export default function CreateProject() {
  const router = useRouter();
  // FILES
  const [certificate, setCertificate] = useState<File | null>(null);
  const [recipientsFile, setRecipientsFile] = useState<File | null>(null);
  const [certificateURL, setCertificateURL] = useState<string | null>(null);
  const [recipientFileUrl, setRecipientFileUrl] = useState<string | null>(null);

  const [certificateId, setCertificateId] = useState<string | null>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedFont, setSelectedFont] = useState<string>('font-inter');
  const [selectedAlignment, setSelectedAlignment] = useState<string>('Center');
  const [selectedFontSize, setSelectedFontSize] = useState<number>(20);
  const [certificateName, setCertificateName] = useState<string | null>(null);
  const [recipientsFileName, setRecipientsFileName] = useState<string | null>(null);

  const reset = () => {
    setCertificate(null);

    setPopupVisible(false);
    setRecipientsFile(null);
  };

  const formSettings: FormField[] = [
    {
      type: 'text',
      name: 'name',
      label: 'PROJECT INFORMATION',
      placeholder: 'Program Name',
      validation: z.string().min(4, 'Enter a valid Project name.'),
      inputClassName: 'mb-4',
    },
    {
      type: 'textarea',
      name: 'description',
      label: undefined,
      placeholder: 'Description',
      validation: z.string().min(4, 'Enter a valid Description.'),
    },
  ];

  const paymentPlan = [
    {
      label: 'Insuer pays',
      description: 'Admin pays ₦1000 per certificate',
      value: 'issuer',
    },
    {
      label: 'Receivers pays',
      description:
        'Each attendee pays ₦1000 to download, with a 70-30 split between CertFill and the issuer',
      value: 'receiver',
    },
  ];

  const uploadRecipientFile = async (file: File, courseId: string): Promise<string> => {
    const formData = new FormData();
    formData.append('recipients', file);

    try {
      const data = await customFetch(`/courses/${courseId}/upload-recipients`, {
        method: 'POST',
        body: formData,
      });

      toast.success('Recipient file uploaded successfully:', data);
      setRecipientFileUrl(data.data); // <--- set state here
      return data.data;
    } catch (error: any) {
      toast.error('Error uploading recipient file:', error);
      throw error;
    }
  };

  const onSubmit = (_: any) => async (data: { description: string; name: string }) => {
    try {
      const date = new Date();
      date.setFullYear(date.getFullYear() + 1);

      const payload = {
        ...data,
        paymentPlan: 'receiver',
        startDate: new Date().toISOString(),
        endDate: date.toISOString(),
        courses: [{ name: 'Course' }],
      };
      const response = await createProgram(payload);
      toast.success(`Your program "${data.name}" was created successfully `);

      if (recipientsFile) {
        await uploadRecipientFile(recipientsFile, response.data._id);
      }

      if (certificate) {
        const certFile = await uploadCertFile(certificate);
        localStorage.setItem('certFile', certFile);
      }
      return router.push(`/projects/${response.data._id}/courses`);
    } catch (e) {
      toast.success((e as Error).message || `Could not complete program `);
    }
  };

  const handleFileChange = (name: 'certificate' | 'recipients') => (files: FileList | null) => {
    const file = files?.[0];
    if (file) {
      if (name === 'certificate') {
        setCertificate(file);
        setCertificateName(file.name);
        const fileURL = URL.createObjectURL(file);
        setCertificateURL(fileURL);
        setPopupVisible(true);
      } else if (name === 'recipients') {
        setRecipientsFile(file);
        setRecipientsFileName(file.name);
      }
    }
  };

  // useEffect(() => {

  //   if (recipientsFile) {
  //     uploadRecipientFile(recipientsFile).catch(console.error);
  //   }
  // }, [recipientsFile]);

  const uploadCertFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('certificate', file);

    try {
      const data = await customFetch(`/certificates/upload-certificate`, {
        method: 'POST',
        body: formData,
      });

      toast.success('Certificate file uploaded successfully');
      return data.data;
    } catch (error) {
      toast.error('Error uploading certificate file');
      throw error;
    }
  };

  const saveCertificateDetails = async (canvasData: any, courseId: string) => {
    if (!certificate || !canvasData) {
      alert('Please upload a certificate and add a text box.');
      return;
    }

    try {
      const certificateFileURL = await uploadCertFile(certificate);
      const certificateDetails = {
        course: courseId,
        fontSize: selectedFontSize,
        fontFamily: selectedFont,
        certificateFile: certificateFileURL,
        alignment: selectedAlignment,
        canvasData: canvasData?.toJSON(),
      };

      const { data } = await customFetch('/certificates', {
        method: 'POST',
        body: JSON.stringify(certificateDetails),
      });

      console.log(data);
      console.log('Certificate details saved successfully:', data);
      setCertificateId(data._id);
      toast.success('Certificate details saved successfully');
    } catch (error) {
      console.error('Error saving certificate details:', error);
    }
  };

  // useEffect(() => {
  //   if (certificateId && recipientFileUrl) {
  //     // Automatically save course when both exist
  //     handleSaveCourse();
  //   }
  // }, [certificateId, recipientFileUrl]);

  const handleSaveCourse = async (courseId: string) => {
    try {
      if (!recipientFileUrl || !certificateId) {
        throw new Error('Please upload a recipients file and certificate');
      }
      const courseUpdate = {
        certificateId: certificateId,
        recipientsCsvFile: recipientFileUrl,
      };
      const response = await customFetch(`/courses/${courseId}`, {
        method: 'PUT',
        body: JSON.stringify(courseUpdate),
      });

      toast.success('Course saved successfully');
      // onSave(response.data);
      reset();
    } catch (error: any) {
      console.log(error);
      toast.error(error?.message || 'Error saving course');
    }
  };

  const handleSave = async (stageData: any) => {
    if (!certificate) {
      alert('Please upload a certificate.');
      return;
    }

    saveCertificateDetails(stageData, '');
    setPopupVisible(false);
    router.refresh();
  };

  return (
    <div className="py-24 bg-greyBy min-h-screen">
      <div className="grid grid-cols-10 w-5/6 mx-auto gap-5">
        <div className="p-5 flex flex-col gap-5 h-full justify-between relative col-span-3 bg-white rounded-[10px]">
          <div className="flex justify-between items-center">
            <Image src={'/web-app-manifest-512x512.png'} alt="CertFill" width={52} height={50} />

            <button className="underline" onClick={() => router.back()}>
              Go Back
            </button>
          </div>

          {/* <div className="text-xs">PROJECT INFORMATION</div> */}
          <DynamicForm
            onSubmit={onSubmit as any}
            formSettings={formSettings}
            hideError
            defaultValues={{ paymentPlan: 'issuer', courses: [{ name: '' }] }}
          >
            {(form) => (
              <div className="">
                <div className="text-xs text-jumbo font-semibold mt-10 mb-3">FILE UPLOAD</div>
                <FileUpload
                  label={
                    certificateURL
                      ? `(${certificateName})`
                      : 'Upload Certificate Design  (.jpg, .png)'
                  }
                  uploadText={certificateURL ? 'Edit' : 'Attach'}
                  accept=".png, .jpg, .jpeg"
                  onFileChange={handleFileChange('certificate')}
                />
                <span className="text-jumbo text-[12px] mb-4">Max size is 5mb</span>

                <FileUpload
                  label={
                    recipientFileUrl
                      ? `(${recipientsFileName})`
                      : 'Upload your Recipient List (.csv file)'
                  }
                  uploadText={recipientFileUrl ? 'Update' : 'Attach'}
                  accept=".csv"
                  onFileChange={handleFileChange('recipients')}
                />

                <span className="text-jumbo text-xs">
                  Download the CSV template here to see the correct data format before uploading.
                  <a
                    href={env.RECIPIENT_SAMPLE_CSV}
                    download
                    className="text-[#FF2B00] underline pl-1 cursor-pointer"
                  >
                    Download
                  </a>
                </span>

                <Button
                  type="submit"
                  disabled={!form.formState.isValid || form.formState.isSubmitting}
                  loading={form.formState.isSubmitting}
                  className="w-full h-[46px] text-base mt-14 bg-[#00A2B9]"
                  onClick={onSubmit}
                >
                  Save and continue
                </Button>
              </div>
            )}
          </DynamicForm>
        </div>

        <div className="col-span-7 bg-white rounded-[10px] flex justify-center items-center">
          {certificateURL ? (
            <img
              src={certificateURL}
              alt="certificate image placeholder"
              width={161}
              height={148}
              className="w-full h-full object-cover"
            />
          ) : (
            <Image
              src={'/image-placeholder.png'}
              alt="certificate image placeholder"
              width={161}
              height={148}
            />
          )}
        </div>
      </div>
    </div>
  );
}

{
  /* <DynamicArrayForm name="courses" control={form.control}>
              {(array) => {
                return (
                  <>
                    {array.fields.map((field, index) => (
                      <div className="flex items-center gap-2  my-2.5 relative" key={index}>
                        <Input
                          key={field.id}
                          className="h-[46px]"
                          id={`${'courses'}.${field.id}`}
                          placeholder={'Course / Cohort/Grade'}
                          value={form.getValues(`${'courses'}.${index}.name`)}
                          onChange={(e) =>
                            form.setValue(`${'courses'}.${index}.name`, e.target.value, {
                              shouldValidate: true,
                            })
                          }
                        />
                        {array.fields.length > 1 && (
                          <Button
                            variant={'outline'}
                            className="absolute right-0 top-0 font-medium p-6 w-[20px] border-none hover:bg-transparent"
                            onClick={() => array.remove(index)}
                          >
                            <Trash2 className="text-red-500" />
                          </Button>
                        )}
                      </div>
                    ))}

                    <Button
                      variant={'dotted'}
                      className="font-medium p-6 w-full border-jumbo"
                      onClick={() => array.append({ name: '' })}
                    >
                      <span className="text-jumbo text-base font-light">
                        Add Learning Track / Course
                      </span>
                    </Button>
                  </>
                );
              }}
            </DynamicArrayForm> */
}

{
  /* <div className="absolute right-3 top-3   z-20">
                  <DropdownMenu>
                    <DropdownMenuTrigger className=" h-full py-3 outline outline-0 flex items-center justify-center ">
                      <Bolt />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-whiteout p-8 w-[300px] min-h-[300px] drop-shadow-xl sm:absolute right-0 sm:-mr-5">
                      <div className="h-full">
                        <h5 className="text-xl font-semibold pb-4 mb-3 border-b border-b-jumbo">
                          Payment Option
                        </h5>
                        {paymentPlan.map((plan) => (
                          <div
                            key={plan.label}
                            className="py-3 cursor-pointer flex"
                            onClick={() => {
                              form.setValue('paymentPlan', plan.value, {
                                shouldValidate: true,
                              });
                            }}
                          >
                            <div className="flex-1">
                              <span className="text-lg text-black block">{plan.label}</span>
                              <span className="text-jumbo text-sm">{plan.description}</span>
                            </div>
                            {form?.getValues('paymentPlan') === plan.value && (
                              <Check className="text-primary" />
                            )}
                          </div>
                        ))}
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div> */
}
