以下所考虑的$C^*$代数均非零且含单位元。

# 交换$C^*$代数与Gelfand变换

设$X$为交换$C^*$代数，$\Delta=\Delta(X)$为$X$的[[弱星拓扑与Gelfand变换#^b121604|极大理想空间]]，赋予弱星拓扑。回顾[[弱星拓扑与Gelfand变换#^b121606|Gelfand变换]]
$$
\Gamma:X\to C(\Delta),\quad x\mapsto\widehat x,\quad
\widehat x(\varphi)=\varphi(x)
$$
现在要说明，$\Delta$上的每个连续复值函数都可以写成某个$\widehat x$的形式。

>[!thm] Stone-Weierstrass逼近定理
>设$K$为紧Hausdorff空间，$S$为$C(K)$的子代数。若
>1. $1\in S$
>2. $S$分离$K$中的点，即对任意$t_1,t_2\in K$，$t_1\ne t_2$，存在$f\in S$使得$f(t_1)\ne f(t_2)$
>3. 若$f\in S$，则$\overline f\in S$
>
>则$S$在$C(K)$中关于一致范数稠密。

^c122301

>[!thm] 交换$C^*$代数的Gelfand表示定理
>设$X$为交换$C^*$代数，则Gelfand变换
>$$
>\Gamma:X\to C(\Delta)
>$$
>为等距$*$同构。

^c122302

**Proof**

由[[弱星拓扑与Gelfand变换#^b121607|Gelfand变换的性质]]，$\Gamma$线性，且$\widehat{xy}=\widehat x\widehat y$，$\widehat 1=1$。又由[[C∗代数的基本性质与谱不变性#^c121608|可乘泛函保持对合]]，对每个$\varphi\in\Delta$，
$$
\widehat{x^*}(\varphi)=\varphi(x^*)=\overline{\varphi(x)}
=\overline{\widehat x(\varphi)}
$$
故$\widehat{x^*}=\overline{\widehat x}$，即$\Gamma$为$*$同态。

因$X$交换，每个$x\in X$都是正规元。由[[C∗代数的基本性质与谱不变性#^c121605|正规元的谱半径]]，
$$
\|\widehat x\|_\infty=\max_{\varphi\in\Delta}|\varphi(x)|
=\max_{\lambda\in\sigma(x)}|\lambda|=r(x)=\|x\|
$$
所以$\Gamma$等距，从而为单射。

下面证明满射。记$S=\{\widehat x:x\in X\}$。若$\widehat{x_n}$在$C(\Delta)$中收敛到$f$，则由
$$
\|x_n-x_m\|=\|\widehat{x_n}-\widehat{x_m}\|_\infty
$$
知$\{x_n\}$为$X$中的Cauchy列。由$X$完备，可取$x\in X$使$x_n\to x$，则$\widehat{x_n}\to\widehat x$，故$f=\widehat x\in S$。于是$S$闭，只需证明$S$在$C(\Delta)$中稠密。

已知$S$为含$1$的子代数，且对复共轭封闭。若$\varphi,\psi\in\Delta$，$\varphi\ne\psi$，则存在$x\in X$使得$\varphi(x)\ne\psi(x)$，即
$$
\widehat x(\varphi)\ne\widehat x(\psi)
$$
故$S$分离$\Delta$中的点。由[[#^c122301|Stone-Weierstrass逼近定理]]，$S=\overline S=C(\Delta)$。

**QED**

# 正规元生成的$C^*$代数

回顾多项式$p(z)=\sum_{k=0}^n a_kz^k$，对$x\in X$可定义$p(x)=\sum_{k=0}^n a_kx^k$。若$f$在$\sigma(x)$的某个开邻域上解析，由[[Riesz函数演算与谱映射定理#^b120103|Riesz函数演算]]也可以定义$f(x)$。现在设$F$只在$\sigma(x)$上有定义且连续，考虑如何定义$F(x)$。

以下设$X$为$C^*$代数，不要求$X$交换。取$x\in X$为正规元，即$x^*x=xx^*$。记$A=C^*(1,x)$为包含$1,x$的最小的$C^*$子代数。由于$A$对对合运算封闭，故$x^*\in A$。对多项式
$$
p(z,\overline z)=\sum_{m,n}a_{mn}z^m\overline z^{\,n}
$$
记$p(x,x^*)=\sum_{m,n}a_{mn}x^m(x^*)^n$，则
$$
A=C^*(1,x)=\overline{\{p(x,x^*):p\text{为多项式}\}}^{\,\|\cdot\|}
$$
因$x$与$x^*$可交换，任意两个这样的多项式可交换，取极限知$A$为交换$C^*$代数。特别地，若$x=x^*$，则$A$就是所有$p(x)$的闭包。

>[!proposition] $C^*(1,x)$的极大理想空间
>记$\Delta=\Delta(A)$，则映射
>$$
>\tau:\Delta\to\sigma_X(x),\quad\varphi\mapsto\varphi(x)
>$$
>为同胚。

^c122303

**Proof**

由[[C∗代数的基本性质与谱不变性#^c121610|谱的不变性]]及[[交换Banach代数的极大理想与可乘泛函#^b120915|用可乘泛函表示谱]]，
$$
\sigma_X(x)=\sigma_A(x)=\{\varphi(x):\varphi\in\Delta\}
$$
所以$\tau$为满射。又$\tau=\widehat x$，故$\tau$连续。

与[[弱星拓扑与Gelfand变换#^b121605|一个元素生成的闭子代数]]的情形相比，这里还要考虑$x^*$。若$\varphi(x)=\psi(x)$，则
$$
\varphi(x^*)=\overline{\varphi(x)}=\overline{\psi(x)}=\psi(x^*)
$$
故$\varphi,\psi$在所有$p(x,x^*)$上的取值相同。由连续性知$\varphi=\psi$，即$\tau$为单射。

由于$\Delta$紧，$\sigma_X(x)$为Hausdorff空间，故[[简明拓扑学#^fc4205|连续双射]]$\tau$为同胚。

**QED**

# 连续函数演算

简记$\sigma(x)=\sigma_X(x)$。由上面的同胚$\tau$，可定义
$$
\tau^\#:C(\sigma(x))\to C(\Delta),\quad F\mapsto F\circ\tau
$$
其逆映射为$g\mapsto g\circ\tau^{-1}$。又$\tau$为满射，故
$$
\|F\circ\tau\|_\infty
=\max_{\varphi\in\Delta}|F(\varphi(x))|
=\max_{\lambda\in\sigma(x)}|F(\lambda)|=\|F\|_\infty
$$
所以$\tau^\#$为等距$*$同构。

另一方面，由[[#^c122302|Gelfand表示定理]]，$\Gamma:A\to C(\Delta)$为等距$*$同构。给定$F\in C(\sigma(x))$，则$F\circ\tau\in C(\Delta)$，存在唯一的$y\in A$使得$\widehat y=F\circ\tau$。这个$y$就记作$F(x)$。

![[正规元的连续函数演算.svg|680]]

>[!def] 正规元的连续函数演算
>设$x\in X$为正规元。对$F\in C(\sigma(x))$，定义
>$$
>F(x)\triangleq\Gamma^{-1}(F\circ\tau)
>$$
>称映射
>$$
>\rho_x:C(\sigma(x))\to C^*(1,x)\subseteq X,\quad F\mapsto F(x)
>$$
>为$x$的连续函数演算。

^c122304

由定义，$\rho_x=\Gamma^{-1}\circ\tau^\#$，故$\rho_x$为$C(\sigma(x))$到$C^*(1,x)$上的等距$*$同构。于是$\|F(x)\|=\|F\|_\infty$，且对每个$\varphi\in\Delta$，
$$
\widehat{F(x)}(\varphi)=F(\varphi(x))
$$

>[!proposition] 连续函数演算的性质
>1. 若$F(z)\equiv1$，则$F(x)=1$。
>2. 若$F(z)=z$，则$F(x)=x$。若$F(z)=\overline z$，则$F(x)=x^*$。
>3. 若$F(z)=p(z,\overline z)$，则$F(x)=p(x,x^*)$。

**Proof**

当$F\equiv1$时，$F\circ\tau=\widehat1$。当$F(z)=z$时，
$$
(F\circ\tau)(\varphi)=\tau(\varphi)=\varphi(x)=\widehat x(\varphi)
$$
故$F(x)=x$。再由$\rho_x$保持对合、加法、数乘与乘法，即得其余结论。

**QED**

>[!thm] 谱映射定理
>设$x\in X$为正规元，$F\in C(\sigma(x))$，则
>$$
>\sigma_X(F(x))=F(\sigma_X(x))
>$$

^c122305

**Proof**

由$C^*$子代数中谱的不变性，$\sigma_X(F(x))=\sigma_A(F(x))$。又$\rho_x$为保单位元的代数同构，故$\lambda1-F(x)$在$A$中可逆当且仅当$\lambda1-F$在$C(\sigma(x))$中可逆。后者等价于对每个$z\in\sigma(x)$都有$F(z)\ne\lambda$，此时其乘法逆元为$1/(\lambda-F)$。所以
$$
\sigma_X(F(x))=\sigma_A(F(x))=\sigma_{C(\sigma(x))}(F)=F(\sigma(x))
$$

**QED**

