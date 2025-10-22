import React from 'react'

export default function Tablerecapitulatif({userData}) {
    if(!userData) return null;
    
    const basicFields = ['nom','adresse', 'email', 'telephone', 'pays'];
  return (
    

<div className="relative overflow-x-auto shadow-md sm:rounded-lg">
    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
                <th colSpan={2} scope="col" className="px-6 py-3 text-center">
                    Tableau récapitulatif
                </th>
            </tr>
        </thead>
        <tbody>
            {
            basicFields.map( (field , index) => (
                // console.log(userData[field])
                userData[field] &&
                 (

                    <tr key={index} className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                        <td className="px-3 py-4 font-medium text-gray-900 dark:text-white">
                            {field.charAt(0).toUpperCase() + field.slice(1)}
                        </td>
                        <td className="px-3 py-4">
                            {userData[field]}
                        </td>
                    </tr>
                 )
                 
            ))
            }
            {/* forfait */}
            {
                (userData.forfait?.length)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td  className="px-3 py-4 font-medium text-gray-900 dark:text-white">
                                   Forfait
                                </td>
                                <td className="px-3 py-4">
                                    {userData.forfait.join(', ')}
                                </td>
                        </tr>
                )

            }

            {

                //  Informations sur les élèves
                    userData.nombreEleves && (
                        <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                            <td  className="px-3 py-4 font-medium text-gray-900  dark:text-white">
                               Nombre d'élèves
                            </td>
                            <td className="px-3 py-4">
                                {userData.nombreEleves}
                            </td>
                        </tr>
                      ) 
            }
            {
                   //  Informations sur les élèves
                      userData.nomsEleves?.length && userData.nombreEleves && (
                        <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                            <td  className="px-3 py-4 font-medium text-gray-900 dark:text-white">
                               Noms des élèves
                            </td>
                            <td className="px-3 py-4">
                                {userData.nomsEleves.join(', ')}
                            </td>
                        </tr>
                    )
                }
                 {
                    // Classes et programmes
                    (userData.classes?.length || userData.programmes?.length ) &&
                    (

                        <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                            <th colspan="2"  className="px-6 py-4 text-center font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                Détails par élève
                            </th>
                        </tr>
                    )
                 }
                 {
                    userData.classes?.length &&(
                            <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td colspan="2"  className="px-6 py-4 text-center font-medium text-gray-900  dark:text-white">
                                    Classe
                                </td>
                           </tr>
                    )
                 }
                 {
                    userData.classes?.length &&(

                               userData.classes.map((classe, index) => (
                                   <tr key={index} className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                       <td  className="px-3 py-4 font-medium text-gray-900  dark:text-white">
                                       Élève {index + 1}: {userData.nomsEleves[index] || ''} 
                                    </td>
                                <td className="px-3 py-4">
                                   - Classe: {classe}
                                </td>
                            </tr>
                            ))
                       
                            
                    )
                  }


                  {/* programmes */}
                  {
                    userData.programmes?.length &&(
                            <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <th colspan="2" scope="row" className="px-6 py-4 text-center font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Programmes
                                </th>
                           </tr>
                    )
                 }
                 {
                    userData.programmes?.length &&(

                               userData.programmes.map((pro, index) => (
                                   <tr key={index} className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                       <td  className="px-3 py-4 font-medium text-gray-900  dark:text-white">
                                       Élève {index + 1}: {userData.nomsEleves[index] || ''}
                                       </td>
                                        <td className="px-3 py-4">
                                          - Programme: {pro}
                                        </td>
                                    </tr>
                               ))     
                    )
                  }


                   {/* forfait */}
            {
                (userData.matieres?.length)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td className="px-3 py-4 font-medium text-gray-900  dark:text-white">
                                   Matieres
                                </td>
                                <td className="px-3 py-4">
                                   <div className='grid grid-cols-2 gap-0'>
                                      {
                                         userData.matieres.map((matiere, index) => (
                                          <span key={index}> {matiere} </span>
                                         ))
                                      }
                                    </div>
                                </td>
                        </tr>
                )
         }{

                (userData.planning?.length)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td  className="px-3 py-4 font-medium text-gray-900  dark:text-white">
                                   Planning des cours:
                                </td>
                                <td className="px-3 py-4">
                                    <div className='flex flex-col gap-2'>
                                      {
                                         userData.planning.map((session, index) => (
                                          <span key={index}>{session.day} à {session.start}  </span>
                                         ))
                                      }
                                    </div>
                                </td>
                        </tr>
                )
             }{
                (userData.commentConnu)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td className="px-3 py-4 font-medium text-gray-900 dark:text-white">
                                   Comment nous avez-vous connus
                                </td>
                                <td className="px-3 py-4">
                                    {userData.commentConnu}
                                </td>
                        </tr>
                )
           }{
                 (userData.montant)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td className="px-3 py-4 font-medium text-gray-900  dark:text-white">
                                   Le Montant du forfait
                                </td> 
                                <td className="px-3 py-4">
                                    {userData.montant} FCFA
                                </td>
                        </tr>
                )
            
            }
            {/* {
                (userData.dateDebut)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td  className="px-3 py-4 font-medium text-gray-900 dark:text-white">
                                  Date de démarrage:
                                </td> 
                                <td className="px-3 py-4">
                                    {userData.dateDebut}
                                </td>
                        </tr>
                )

             } */}
             {
                (userData.conditions)  && 
                (
                         <tr className="odd:bg-white odd:dark:bg-gray-900 even:bg-gray-50 even:dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200">
                                <td  className="px-3 py-4 font-medium text-gray-900 dark:text-white">
                                 Conditions générales acceptées:
                                </td> 
                                <td className="px-3 py-4">
                                    {userData.conditions}
                                </td>
                        </tr>
                )

            }
            
           
           
        </tbody>
    </table>
</div>


  )
}
