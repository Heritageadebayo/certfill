'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import logo from '@/public/certLogo.svg';
import { ChevronsDown, ChevronsUp } from 'lucide-react';
import GradeForm from '@/components/organism/certificate/grade-form';
import Link from 'next/link';
import { confirmProgramPayment, confirmProgramSetup, getSinglePrograms } from '@/service/programs';
import { useMutation, useQuery } from '@tanstack/react-query';
import { LoadingAtom } from '@/components/atom/loading';
import { Switch } from '@/components/molecule/switch';
import { Button } from '@/components/molecule/button';
import { formatToCurrency } from '@/utils/utils';
import PaystackPop from '@paystack/inline-js';
import { toast } from 'sonner';
import StageProgress from '@/components/atom/stageProgress';
import CertificateUploadNew from '@/components/organism/certificate/certificate-new';
import customFetch from '@/service/https';

interface ProgramDetails {
  name: string;
  description: string;
  courses: Array<Course>;
}

interface Course {
  name: string;
  _id: string;
}

function ProgramDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [sendEmail, setSendEmail] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<string | null>(null);
  const [selectedFont, setSelectedFont] = useState<string>('font-inter');
  const [selectedFontSize, setSelectedFontSize] = useState<number>(20);
  const [selectedAlignment, setSelectedAlignment] = useState<string>('Center');

  const idempotencyKey = React.useId() + Date.now();

  const {
    data: program,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['program-' + id],
    queryFn: () => getSinglePrograms(id as string),
  });
  const finalize = useMutation({
    mutationFn: confirmProgramPayment,
    onError(error) {
      toast.error(error.message);
    },
    onSuccess: async ({ data, code }, v, con) => {
      if (code === 'PAYMENT_SUCCESSFUL') {
        router.push(`../${data.shortcode}/complete`);
      } else {
        finalize.reset();
      }
    },
  });

  const mutation = useMutation({
    mutationFn: confirmProgramSetup,
    onError(error) {
      toast.error(error.message);
    },
    onSuccess: async ({ data, code }) => {
      if (code === 'PROGRAM_SUCCESSFUL' && data.shortcode?.startsWith('CF.')) {
        router.push(`../${data.shortcode}/complete`);
        return;
      }
      if (code === 'PAYMENT_REQUIRED' && data.pay) {
        try {
          const popup = new PaystackPop();
          await popup.checkout({
            ...data.pay,
            onSuccess(tranx) {
              finalize.mutate(tranx);
            },
            onError(error) {
              if (error?.message?.toLowerCase()?.includes('duplicate')) {
                finalize.mutate(data.pay);
                return;
              }
              toast.error(error.message);
            },
          });
        } catch (e) {
          // TODO: track analytic
        }
        return;
      }
      throw 'Please upload all required documents.';
    },
  });

  useEffect(() => {
    if (program?.courses?.length && !activeIndex) {
      setActiveIndex(program.courses[0]._id);
    }
  }, [program, activeIndex]);

  React.useEffect(() => {
    if (!program?.shortcode) return;
    router.prefetch(`../${program?.shortcode}/complete`);
  }, []);

  if (loading) return <LoadingAtom />;

  if (error || !program)
    return <p className="text-red-500">Error: {error?.message || 'Service error'}</p>;

  const toggleCourse = (_id: string) => {
    setActiveIndex(_id === activeIndex ? null : _id);
  };
  const handleGradeFormUpdate = (course: any) => {
    refetch();
  };

  const totalRecipients = program?.courses?.reduce((acc: any, cur: any) => {
    return acc + (cur?.recipients?.length || 0);
  }, 0);
  const programPrice = Number(program?.price || 100);

  const saveCertificateDetails = async (canvasData: any) => {
    // if (!certificate || !canvasData) {
    //   alert('Please upload a certificate and add a text box.');
    //   return;
    // }

    try {
      // const certificateFileURL = await uploadCertFile(certificate);
      const certificateDetails = {
        course: id,
        fontSize: selectedFontSize,
        fontFamily: selectedFont,
        certificateFile: '',
        alignment: selectedAlignment,
        canvasData: canvasData?.toJSON(),
      };
      const { data } = await customFetch('/certificates', {
        method: 'POST',
        body: JSON.stringify(certificateDetails),
      });

      // console.log('Certificate details saved successfully:', data);
      // setCertificateId(data._id);
      toast.success('Certificate details saved successfully');
    } catch (error) {
      console.error('Error saving certificate details:', error);
    }
  };

  const handleSave = async (stageData: any) => {
    // if (!certificate) {
    //   alert('Please upload a certificate.');
    //   return;
    // }

    saveCertificateDetails(stageData);
    router.refresh();
  };

  return (
    <div className="py-16 bg-greyBy min-h-screen">
      <CertificateUploadNew
        // certificateURL="https://res.cloudinary.com/dpsdpnqof/image/upload/v1753782374/enokoly10xotds5gdqt5.png"
        onSave={handleSave}
        selectedFont={selectedFont}
        selectedFontSize={selectedFontSize}
        onFontChange={setSelectedFont}
        onFontSizeChange={setSelectedFontSize}
        selectedAlignment={selectedAlignment}
        onAlignmentChange={setSelectedAlignment}
        handleFileChange={() => {}}
        program={program}
      />
    </div>
  );
}

export default ProgramDetailsPage;

//  <div className="bg-greyBy min-h-screen">

//     <div className="w-5/6 mx-auto">
//       <div className="h-full grow bg-white text-black flex flex-col justify-between  max-sm:p-4 pb-20 min-h-screen">
//         <div className="flex justify-between items-center">
//           <Image src={'/web-app-manifest-512x512.png'} alt="CertFill" width={52} height={50} />
//           <Link href={'#'} className="underline">
//             Go Back
//           </Link>
//         </div>

//         <h1 className="text-2xl font-medium mb-4">{program?.name}</h1>
//         <div className="pb-20 pt-8 w-full">
//       <StageProgress currentStage={2} stages={['Details', 'Upload', 'Payment', 'Done']} />
//     </div>

//         <div className="mx-auto max-w-[700px] w-full">
//           {program && (
//             <div className="w-full py-8">
//               {program?.courses.map((course: any) => (
//                 <div className="flex flex-col gap-4 mb-3" key={course._id}>
//                   <div
//                     className="text-2xl flex-row justify-between flex"
//                     onClick={() => toggleCourse(course._id)}
//                   >
//                     <span>{course.name}</span>
//                     <span className="text-xl">
//                       {activeIndex === course._id ? <ChevronsUp /> : <ChevronsDown />}
//                     </span>
//                   </div>

//                   {activeIndex === course._id && (
//                     <div className="mt-2 text-gray-600 leading-6 w-full font-satoshi text-lg lg:max-w-[650px] slg:max-w-[590px]">
//                       <GradeForm onSave={handleGradeFormUpdate} courseId={course._id} />
//                     </div>
//                   )}
//                 </div>
//               ))}
//             </div>
//           )}

//           <button type="button" className="inputField border-dashed text-center my-5 hidden">
//             Add Learning Track / Course
//           </button>

//           {/* TODO: enable it later */}
//           <div className="flex justify-between items-center py-3">
//         <span>Send to individual mails</span>
//         <Switch checked={sendEmail} onCheckedChange={setSendEmail} />
//       </div>
//           <Button
//             disabled={
//               mutation.isPending ||
//               finalize.isPending ||
//               (mutation.isSuccess && finalize.isSuccess)
//             }
//             loading={mutation.isPending || finalize.isPending}
//             className="w-full h-[50px]"
//             onClick={() => mutation.mutate({ id, sendEmail, idempotencyKey })}
//           >
//             {program.paymentPlan === 'issuer' && !program.paymentComplete
//               ? 'Proceed to make payment'
//               : 'Complete and Continue'}
//           </Button>
//           {/* { ' TODO': calculate for additional courses and students */}
//           <p className="py-2 text-center">
//             <span>
//               You have successfully uploaded {formatToCurrency(totalRecipients)} names. The total
//               cost is
//               <strong className="px-2">
//                 ₦{formatToCurrency(programPrice * totalRecipients)}
//               </strong>
//             </span>
//           </p>
//         </div>
//       </div>

//       <div className="bg-white"></div>

//     </div>
//   </div>
