# 对合与$C^*$代数

>[!def] $C^*$代数
>设$A$为复[[Banach代数的基本性质与谱#^b112501|Banach代数]]。若映射
>$$
>*:A\to A,\quad x\mapsto x^*
>$$
>满足对任意$x,y\in A$，$\alpha,\beta\in\mathbb C$，有
>1. $(\alpha x+\beta y)^*=\overline\alpha x^*+\overline\beta y^*$
>2. $(xy)^*=y^*x^*$
>3. $(x^*)^*=x$
>
>则称$*$为$A$上的对合。若还满足$C^*$恒等式
>$$
>\|x^*x\|=\|x\|^2,\quad\forall x\in A
>$$
>则称$A$为$C^*$代数。

^c121601

这里并不要求$A$有单位元。

>[!example] $C^*$代数的例子
>1. $A=\mathbb C$，取$z^*=\overline z$。
>2. $A=C[0,1]$，取$f^*(t)=\overline{f(t)}$，则$\|f^*f\|_\infty=\||f|^2\|_\infty=\|f\|_\infty^2$。
>3. $A=\mathcal B(H)$，其中$H$为复Hilbert空间，对合即取[[Hilbert空间上的伴随算子|伴随算子]]。

对于第三个例子，已知$\|T^*\|=\|T\|$，故$\|T^*T\|\le\|T\|^2$。反过来，对任意$h\in H$，
$$
\|Th\|^2=\langle Th,Th\rangle
=\langle T^*Th,h\rangle\le\|T^*T\|\|h\|^2
$$
对$\|h\|\le1$取上确界，便得到$\|T\|^2\le\|T^*T\|$。

>[!proposition] 对合的基本性质
>设$A$为非零$C^*$代数。
>1. 若$A$有单位元$1$，则$1^*=1$，$\|1\|=1$。
>2. 对任意$x\in A$，$\|x^*\|=\|x\|$。
>3. 若$x$可逆，则$x^*$可逆，且$(x^*)^{-1}=(x^{-1})^*$。

^c121602

**Proof**

若$1\in A$，则对任意$x\in A$，
$$
1^*x=(x^*1)^*=x,\quad x1^*=(1x^*)^*=x
$$
故$1^*$也是单位元，由唯一性知$1^*=1$。于是$\|1\|^2=\|1^*1\|=\|1\|$，又$1\ne0$，故$\|1\|=1$。

由$C^*$恒等式，
$$
\|x\|^2=\|x^*x\|\le\|x^*\|\|x\|
$$
故$\|x\|\le\|x^*\|$。将$x$换为$x^*$，又有$\|x^*\|\le\|(x^*)^*\|=\|x\|$，从而等号成立。

若$xy=yx=1$，两边取对合得$y^*x^*=x^*y^*=1$，即$(x^*)^{-1}=y^*=(x^{-1})^*$。

**QED**

# 酉元、自伴元与正规元

>[!def] 酉元、自伴元与正规元
>设$x\in A$。
>1. 若$x^*x=xx^*=1$，则称$x$为酉元，此时$x^{-1}=x^*$。
>2. 若$x^*=x$，则称$x$为自伴元。
>3. 若$x^*x=xx^*$，则称$x$为正规元。

^c121603

自伴元与酉元都是正规元。对$\mathcal B(H)$，这三个定义分别对应于酉算子、自伴算子与[[Hilbert空间上的伴随算子#^5ea474|正规算子]]。其中$T^*T=I$说明$T$等距，$TT^*=I$说明每个$h\in H$都可写成$T(T^*h)$，故$T$为满射。反之，若$T$为满的线性等距映射，则$T^*T=I$且$T$可逆，故$T^*=T^{-1}$。

>[!proposition] 用两个自伴元表示任意元素
>任意$x\in A$都可唯一地写成$x=a+ib$，其中$a,b$均为自伴元。

^c121604

**Proof**

若$x=a+ib$且$a^*=a,b^*=b$，则$x^*=a-ib$，从而只需取
$$
a=\frac{x+x^*}{2},\quad b=\frac{x-x^*}{2i}
$$
显然$a^*=a$。注意对合关于数乘是共轭线性的，故
$$
b^*=\overline{\left(\frac1{2i}\right)}(x^*-x)
=-\frac1{2i}(x^*-x)=b
$$
又$a+ib=x$，故结论成立。

**QED**

## 正规元的谱半径

以下所考虑的$C^*$代数均非零且含单位元。

>[!thm] 正规元的谱半径
>设$x\in A$为正规元，则
>$$
>r(x)=\|x\|
>$$

^c121605

**Proof**

先证明$\|x^2\|=\|x\|^2$。因为$x^*x$是自伴元，由$C^*$恒等式有
$$
\|(x^*x)^2\|=\|(x^*x)^*(x^*x)\|
=\|x^*x\|^2=\|x\|^4
$$
另一方面，由$x$正规，$x$与$x^*$可交换，故
$$
(x^*x)^2=x^*(xx^*)x=(x^*)^2x^2=(x^2)^*x^2
$$
再用一次$C^*$恒等式得到$\|x^2\|^2=\|x\|^4$，即$\|x^2\|=\|x\|^2$。

由于$x^2$与$(x^2)^*=(x^*)^2$仍可交换，$x^2$也是正规元。将上面的等式用于$x^2$，得$\|x^4\|=\|x^2\|^2=\|x\|^4$。归纳得到
$$
\|x^{2^n}\|=\|x\|^{2^n},\quad n\ge1
$$
由[[Banach代数的基本性质与谱#^b112513|谱半径公式]]，$\|x^m\|^{1/m}$的极限存在，取子列$m=2^n$便有
$$
r(x)=\lim_{m\to\infty}\|x^m\|^{1/m}
=\lim_{n\to\infty}\|x^{2^n}\|^{1/2^n}=\|x\|
$$

**QED**

# $*$同态与可乘泛函

>[!def] $*$同态
>设$A,B$为$C^*$代数，$\varphi:A\to B$为复线性映射。若
>$$
>\varphi(xy)=\varphi(x)\varphi(y),\quad
>\varphi(x^*)=\varphi(x)^*
>$$
>则称$\varphi$为$*$同态。若还满足$\varphi(1_A)=1_B$，则称$\varphi$为保单位元的$*$同态。

>[!thm] 保单位元的$*$同态是有界的
>设$\varphi:A\to B$为保单位元的$*$同态，则
>$$
>\|\varphi(x)\|\le\|x\|,\quad\forall x\in A
>$$

^c121606

**Proof**

先看谱的包含关系。若$xy=yx=1_A$，则
$$
\varphi(x)\varphi(y)=\varphi(y)\varphi(x)=\varphi(1_A)=1_B
$$
即$\varphi$把可逆元映为可逆元。若$\lambda\notin\sigma_A(x)$，则$\lambda1_A-x$可逆，故$\varphi(\lambda1_A-x)=\lambda1_B-\varphi(x)$可逆。因此
$$
\sigma_B(\varphi(x))\subseteq\sigma_A(x)
$$

对任意$x\in A$，$x^*x$与$\varphi(x^*x)=\varphi(x)^*\varphi(x)$均为自伴元。由[[#^c121605|正规元的谱半径]]，
$$
\begin{aligned}
\|\varphi(x)\|^2
&=\|\varphi(x)^*\varphi(x)\|=\|\varphi(x^*x)\|\\
&=r_B(\varphi(x^*x))\le r_A(x^*x)\\
&=\|x^*x\|=\|x\|^2
\end{aligned}
$$
两边开方即得结论。

**QED**

## 可乘泛函与自伴元

设$f:A\to\mathbb C$为非零可乘线性泛函。这里并未假设$f(x^*)=\overline{f(x)}$。由[[交换Banach代数的极大理想与可乘泛函#^b120912|可乘泛函的连续性]]的证明可知，$f(1)=1$且$\|f\|=1$，这一步不需要$A$交换。

>[!thm] 可乘泛函在自伴元上取实值
>若$x=x^*$，则$f(x)\in\mathbb R$。

^c121607

**Proof**

令$f(x)=\alpha+i\beta$，其中$\alpha,\beta\in\mathbb R$。任取$t\in\mathbb R$，则
$$
\begin{aligned}
\alpha^2+(\beta+t)^2
&=|f(x+it1)|^2\le\|x+it1\|^2\\
&=\|(x-it1)(x+it1)\|\\
&=\|x^2+t^2 1\|\le\|x\|^2+t^2
\end{aligned}
$$
两边消去$t^2$得到
$$
2\beta t\le\|x\|^2-\alpha^2-\beta^2,\quad\forall t\in\mathbb R
$$
右端与$t$无关。若$\beta>0$，令$t\to+\infty$，若$\beta<0$，令$t\to-\infty$，均得矛盾。因此$\beta=0$，即$f(x)\in\mathbb R$。

**QED**

>[!cor] 可乘泛函保持对合
>对任意$x\in A$，有
>$$
>f(x^*)=\overline{f(x)},\quad f(x^*x)=|f(x)|^2
>$$

^c121608

**Proof**

将$x$写成[[#^c121604|两个自伴元的线性组合]]，即$x=a+ib$，其中$a,b$均自伴。于是$f(a),f(b)\in\mathbb R$，所以
$$
f(x^*)=f(a-ib)=f(a)-if(b)=\overline{f(a)+if(b)}=\overline{f(x)}
$$
再由可乘性即得$f(x^*x)=f(x^*)f(x)=|f(x)|^2$。

**QED**

>[!cor] 交换$C^*$代数中自伴元的谱
>若$A$为交换$C^*$代数，$x=x^*$，则$\sigma_A(x)\subseteq\mathbb R$。

^c121609

**Proof**

由[[交换Banach代数的极大理想与可乘泛函#^b120915|用可乘泛函表示谱]]，
$$
\sigma_A(x)=\{f(x):f\in\Delta(A)\}\subseteq\mathbb R
$$

**QED**

# $C^*$子代数中的谱

回顾[[谱的填洞与多项式凸包#^b120901|闭子代数中谱的边界]]，若$1\in A\subseteq B$，$A$为$B$的闭子代数，则对$x\in A$有
$$
\sigma_B(x)\subseteq\sigma_A(x),\quad
\partial\sigma_A(x)\subseteq\sigma_B(x)
$$
一般地，$\sigma_A(x)$可以比$\sigma_B(x)$多出$\rho_B(x)$的某些有界连通分支。

>[!thm] $C^*$子代数中谱的不变性
>设$B$为$C^*$代数，$A$是$B$中含同一单位元的$C^*$子代数，即$A$为含$1_B$且对取对合封闭的闭子代数。则对任意$x\in A$，
>$$
>\sigma_A(x)=\sigma_B(x)
>$$

^c121610

**Proof**

先考虑$x=x^*$的情形。取由$1,x$生成的闭子代数
$$
C=\overline{\{p(x):p\in\mathbb C[z]\}}^{\,\|\cdot\|}
$$
因$x$自伴，若$p(x)=\sum_{k=0}^n a_k x^k$，则$p(x)^*=\sum_{k=0}^n\overline{a_k}x^k$仍为$x$的多项式。又取对合是等距的，故$C$对取对合封闭。于是$C$为交换$C^*$代数，且$1\in C\subseteq A\subseteq B$。

由[[#^c121609|交换情形下自伴元的谱]]知$\sigma_C(x)\subseteq\mathbb R$。注意这里的边界是在复平面中取的。对$\lambda\in\sigma_C(x)$及任意$\varepsilon>0$，点$\lambda+i\varepsilon/2$属于$B(\lambda,\varepsilon)$却不属于$\sigma_C(x)$。所以$\sigma_C(x)$没有内点，又它是闭集，故
$$
\sigma_C(x)=\partial\sigma_C(x)
$$

例如在$C[0,1]$中取$u(t)=t$，则$\sigma(u)=[0,1]$。即使$\lambda\in(0,1)$，它也是$\sigma(u)$在复平面中的边界点。

![[实轴上的谱与复平面中的边界.svg|630]]

对$C\subseteq B$应用闭子代数中谱的边界定理，得到
$$
\sigma_B(x)\subseteq\sigma_A(x)\subseteq\sigma_C(x)
=\partial\sigma_C(x)\subseteq\sigma_B(x)
$$
故三个谱相等。特别地，一般$C^*$代数中自伴元的谱也包含于实轴。

再考虑任意$x\in A$。只需证明若$x$在$B$中可逆，则$x$在$A$中也可逆。设$y\in B$满足$xy=yx=1$，则
$$
\begin{aligned}
(x^*x)(yy^*)&=x^*(xy)y^*=x^*y^*=(yx)^*=1\\
(yy^*)(x^*x)&=y(xy)^*x=yx=1
\end{aligned}
$$
于是$x^*x$在$B$中可逆，其逆为$yy^*$。由于$x^*x\in A$且自伴，由第一步知$0\notin\sigma_A(x^*x)$，故$x^*x$在$A$中可逆。由逆的唯一性，$yy^*=(x^*x)^{-1}\in A$，从而
$$
y=y(xy)^*=(yy^*)x^*\in A
$$
将这一结论用于$\lambda1-x$，即得$\sigma_A(x)=\sigma_B(x)$。

**QED**

# 交换$C^*$代数与Gelfand变换

若$A$交换，则每个$x\in A$都是正规元。由[[弱星拓扑与Gelfand变换#^b121607|Gelfand变换的性质]]及[[#^c121605|正规元的谱半径]]，
$$
\|\widehat x\|_\infty=r(x)=\|x\|
$$
又由[[#^c121608|可乘泛函保持对合]]，对任意$\varphi\in\Delta(A)$，
$$
\widehat{x^*}(\varphi)=\varphi(x^*)
=\overline{\varphi(x)}=\overline{\widehat x(\varphi)}
$$
所以Gelfand变换保持范数与对合。

回顾[[Riesz函数演算与谱映射定理#Riesz函数演算|Riesz函数演算]]，当$f$在$\sigma_A(x)$的某个开邻域上解析时，可以定义$f(x)$，且由[[Riesz函数演算与谱映射定理#^b120105|谱映射定理]]有$\sigma_A(f(x))=f(\sigma_A(x))$。对于$C^*$代数中的正规元，若只要求$f$在$\sigma_A(x)$上连续，如何定义$f(x)$？见[[Gelfand表示定理与连续函数演算#^c122304|正规元的连续函数演算]]。

