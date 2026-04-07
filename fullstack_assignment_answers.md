Нийт даалгаврыг 3 хэсэгт хуваасан бөгөөд хэсэг бүр дээр өөр өөр чадварыг шалгахаар бэлдсэн:

I. Backend/Frontend — суурь ойлголт шалгах асуултууд  
II. Practical — жижиг хэмжээний API хөгжүүлэх  
III. Infrastructure — шинээр судлах төрлийн асуултууд

## I. Backend/Frontend асуултууд

**1. CSS-ийн block, inline, inline-block утгуудын ялгаа юу вэ?**

- block элемент нь шинэ мөрөөс эхэлж, container-ийн бүтэн өргөнийг эзэлдэг. width, height тохируулж болдог.
- inline элемент нь шинэ мөр үүсгэхгүй, зөвхөн content-ийн хэмжээг эзэлнэ. width, height ажиллахгүй.
- inline-block нь inline шиг мөр эвдэхгүй ч block шиг width, height тохируулж болдог.

**2. JavaScript-ийн == болон === хоёрын гол ялгаа юу вэ?**

- == нь утгыг харьцуулахдаа type conversion хийдэг.
- === нь утга болон төрлийг хоёуланг нь яг ижил эсэхийг шалгана.

**3. Promise гэж юу вэ? async/await ашиглахын давуу тал юу вэ? Мөн error handling-ийн талаар бичнэ үү.**

Promise нь asynchronous үйлдлийн үр дүнг илэрхийлдэг объект (`pending`, `fulfilled`, `rejected` төлөвтэй).

async/await нь Promise-г илүү ойлгомжтой, дараалсан байдлаар бичих боломж олгодог. Мөн `.then().catch()` chain-ийн оронд synchronous код шиг уншигдах хэв маягаар бичих боломж олгодог.

Error Handling: Promise дээр .catch() ашиглана, async/await дээр try/catch ашиглана.

**4. React-д useMemo болон useCallback hook-үүдийг ямар тохиолдолд ашигладаг вэ? Ашиглахгүй бол ямар асуудал үүсэх вэ?**

Performance Optimization буюу гүйцэтгэлийг сайжруулахад зориулагдсан. Гол зорилго нь "Memoization" буюу өмнөх тооцооллын үр дүнг санах ойдоо хадгалж, шаардлагагүй дахин ачааллаас зайлсхийх юм.

`useMemo` нь ямар нэгэн тооцооллын үр дүнг (value) санах ойдоо хадгалахад ашиглагддаг. Маш их хугацаа эсвэл нөөц шаардсан (expensive calculation) тооцоолол хийж байгаа үед ашиглана. Хамааралтай утга (dependency) өөрчлөгдөөгүй тохиолдолд уг тооцооллыг дахин хийхгүйгээр өмнөх үр дүнг шууд буцаана.

`useCallback` нь функцын (function instance) өөрийг нь санах ойдоо хадгалахад ашиглагддаг. Тухайн функцийг React.memo ашигласан "Child component"-д props болгож дамжуулж байгаа үед. `useCallback` ашигласнаар хамааралтай утга өөрчлөгдөөгүй бол тухайн функцийг дахин шинээр үүсгэхгүй, ижил хаягтай хуучин функцийг ашиглана.

Ашиглахгүй бол component-ийн state өөрчлөгдөх бүрт тооцоолол дахин дахин ажиллаж гацалт, удаашрал үүснэ. Мөн parent component render хийх бүрт child шаардлагагүй render хийнэ. 

**5. React дээр unnecessary re-renders үүсэх нийтлэг шалтгаанууд юу вэ? Үүнийг хэрхэн засах вэ?**
 - State/props өөрчлөлт (Parent re-render болоход child бүр дахин render хийх) --> `React.memo ашиглах`
 - Шинэ object/array reference ({} эсвэл [] render болох бүрт шинэ reference үүсдэг) --> `useMemo ашиглах`
 - Шинэ function reference (Function render болох бүрт шинэ reference үүсдэг) --> `useCallback ашиглах`
 - Context-ийн аль нэг утга өөрчлөгдөхөд бүх consumer re-render хийх --> `Context-ийг хуваах, useMemo ашиглах`

**6. FastAPI-д request body-г хэрхэн validate хийдэг вэ?**

FastAPI нь Pydantic model ашиглан request body-г validate хийдэг. Model дээр type болон constraint тодорхойлсноор буруу өгөгдөл ирвэл автоматаар алдаа буцаана.

**7. Dependency Injection гэж юу вэ? FastAPI-д яаж ашигладаг вэ?**

Dependency Injection нь нэг component-ийн шаардлагатай "dependency" (хамаарал)-уудыг тухайн component өөрөө үүсгэхийн оронд гаднаас дамжуулах загварчлалын арга.

FastAPI-д Depends()-ийг import хийж ашигладаг.

**8. FastAPI-д async болон sync function-ийн ялгаа юу вэ?, Давуу болон сул талыг товчхон бичнэ үү.**

- sync нь нэг request ирээд дууссаны дараа дараагийн request хийгдэнэ. Тооцоолол ихтэй ажилд тустай ч нэг request дуустал дараагийн нь хүлээнэ.
- async нь await ашигладаг ба нэг request хүлээгдэж байх хооронд өөр request боловсруулна. Олон request боловсруулахад ашигтай. Бичих, ойлгоход sync-ээ бодвол төвөгтэй.

**9. FastAPI-д middleware гэж юу вэ? Ямар үед ашигладаг вэ?**

**Middleware** нь request endpoint-д хүрэхийн өмнө болон response client-д буцахын өмнө дунд шатанд ажилладаг функц.

**Хэрэглээнүүд:**

- `Logging` - Бүх request-ийн мэдээлэл бүртгэх
- `Authentication` - Token шалгах (глобал)
- `CORS` - Cross-origin request зөвшөөрөх
- `Rate limiting` - Хэт олон request-ийг хязгаарлах 
- `Compression` - Response-ийг gzip-ээр шахах 
- `Request timing` - Гүйцэтгэлийн хугацаа хэмжих 

**10. Python-д decorator гэж юу вэ? FastAPI-д @app.get() гэх мэт decorator ямар үүрэгтэй вэ?**

Decorator нь function-ийг өөрчлөхгүйгээр нэмэлт behavior нэмэх арга.

FastAPI-д @app.get(), @app.post() зэрэг decorator нь тухайн function-ийг HTTP endpoint болгож, ямар URL болон method-д холбогдохыг тодорхойлдог.


## II. Practical

Framework: FASTAPI
- **Framework:** FastAPI ашигласан
- **UI Design:** CSS & JAVASCRIPT ашигласан
- **Backend API:** FastAPI ашиглан persona chat API үүсгэх.
- **Language:** English болон Монголоор хариулт өгнө. (Асуултаас шалтгаалж)
- **LLM:** Gemini 3 preview ашигласан 
- **Storage:** personas.json файл

**Ажиллуулах:**
1. GEMINI_API_KEY-ийг environment variable-даа оруулна. 
2. uvicorn main:app --reload (FASTAPI дээрх: http://127.0.0.1:8000/docs#/)
3. python -m http.server 5500 (UI засварласан хэлбэр: http://127.0.0.1:5500/)

## III. Infrastructure ☁️

**1. Terraform гэж юу вэ? Ашиглахын гол ач холбогдол юу вэ? Ойлгомжтой тайлбарлана уу.**

Terraform нь cloud болон infrastructure (server, database, network гэх мэт)-ийг код ашиглан удирдах (Infrastructure as Code) хэрэгсэл юм. Сервер, сүлжээ, өгөгдлийн сан зэргийг гараараа (GUI ашиглан) тохируулахын оронд тусгай хэлээр (HCL - HashiCorp Configuration Language) бичиж автоматжуулна.

Гол ач холбогдол:
- Олон зуун серверийг хэдхэн секундийн дотор бэлэн болгоно.
- Кодоо Git дээр хадгалснаар өмнөх хувилбар руугаа буцах, хэн юу өөрчилснийг хянах боломжтой.

Multi-cloud: AWS, Azure, Google Cloud зэрэг олон төрлийн cloud үйлчилгээг нэг хэрэгслээр удирдана.

**2. Terraform State: State файл гэж юу вэ? Remote state болон state locking ашиглахын давуу тал юу вэ?**

`State файл` нь Terraform ямар resource үүсгэсэн, одоогийн байдал нь ямар байгааг хадгалдаг файл юм. (жишээ нь: ямар server, ямар IP, ямар тохиргоо байгаа гэх мэт)

`Remote state`: State файлыг өөрийн компьютер дээр биш, дундын онлайн хадгалах санд (жишээ нь AWS S3) байршуулахыг хэлнэ. Ингэснээр багийн гишүүд бүгд нэг ижил мэдээлэл дээр ажиллана.

`State Locking`: Хэрэв хоёр хүн зэрэг өөрчлөлт хийх гэж оролдвол Terraform файлыг "түгждэг". Энэ нь өгөгдөл давхцах эсвэл дэд бүтэц эвдрэхээс хамгаалах зорилготой.

**3. IaaS / PaaS / SaaS гурвын ялгааг тайлбарлана уу.**

- IaaS (Infrastructure as a Service) - Зөвхөн дэд бүтэц (сервер, сүлжээ) түрээслэнэ. Үйлдлийн систем, аппликейшнээ өөрөө суулгана.

- PaaS (Platform as a Service) - Хөгжүүлэгчдэд зориулсан платформ. Зөвхөн кодоо бичнэ, бусад серверийн тохиргоог платформ хариуцна.

- SaaS (Software as a Service) - Бэлэн болсон программ хангамжийг интернэтээр ашиглах.

**4. Serverless computing гэж юу вэ?**

Хөгжүүлэгч сервер, үйлдлийн систем, шинэчлэлт зэрэг арын ажлуудад огт санаа зовох шаардлагагүй технологийг хэлнэ. Код зөвхөн ямар нэгэн үйлдэл (event) болоход л ажиллана (жишээ нь: хэрэглэгч зураг оруулах үед).

**5. DDoS халдлагаас хэрхэн хамгаалах вэ?**

DDoS (Distributed Denial of Service) нь маш олон төхөөрөмжөөс нэгэн зэрэг хуурамч хүсэлт илгээж, вэб сайтыг ачааллаар унагах халдлага юм.

**Сэргийлэх аргууд**

- Web Application Firewall (WAF): Сэжигтэй хүсэлтүүдийг шүүж, хаах.
- Нэг IP хаягнаас ирэх хүсэлтийн тоог хязгаарлах.
- Ачаалал ихсэх үед серверийн хүчин чадлыг автоматаар нэмэгдүүлж, тэсвэрлэх.
- CND (Content Delivery Network) ашиглан үндсэн сервер дээр очих ачааллыг багасгах